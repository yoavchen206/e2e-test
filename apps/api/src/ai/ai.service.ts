import {
  Injectable,
  Inject,
  ServiceUnavailableException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { createHash } from 'crypto';
import { eq } from 'drizzle-orm';
import { Observable } from 'rxjs';
import { DRIZZLE_CLIENT } from '../db/database.constants';
import type { DrizzleClient } from '../db/client';
import { aiFeedback } from '../db/schema';
import { AiChatDto } from './dto/ai-chat.dto';
import { AiFeedbackDto } from './dto/ai-feedback.dto';
import type { RequestUser } from '../common/decorators/current-user.decorator';
import type { ResumeSections, SectionKey } from '@resumeapp/shared-types';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly openai: OpenAI;

  constructor(
    private readonly config: ConfigService,
    @Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient,
  ) {
    this.openai = new OpenAI({
      apiKey: this.config.get<string>('OPENAI_API_KEY'),
    });
  }

  /**
   * Stream an AI chat response as SSE tokens.
   * Returns an Observable that emits { data: string } events.
   */
  chatStream(dto: AiChatDto, _user: RequestUser): Observable<MessageEvent> {
    return new Observable((subscriber) => {
      const run = async () => {
        try {
          const systemPrompt = this.buildSystemPrompt(
            dto.sectionContext,
            dto.resumeContext,
          );

          const stream = await this.openai.chat.completions.create({
            model: 'gpt-4o',
            stream: true,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: dto.prompt },
            ],
            max_tokens: 1024,
            temperature: 0.7,
          });

          for await (const chunk of stream) {
            const token = chunk.choices[0]?.delta?.content ?? '';
            if (token) {
              subscriber.next({ data: JSON.stringify({ token }) } as MessageEvent);
            }
          }

          subscriber.next({ data: '[DONE]' } as MessageEvent);
          subscriber.complete();
        } catch (err) {
          this.logger.error('OpenAI streaming error', err);
          subscriber.error(
            new ServiceUnavailableException(
              'AI service is temporarily unavailable. Please try again.',
            ),
          );
        }
      };

      void run();
    });
  }

  /**
   * Non-streaming fallback — returns full response as JSON.
   */
  async chat(dto: AiChatDto, _user: RequestUser) {
    try {
      const systemPrompt = this.buildSystemPrompt(
        dto.sectionContext,
        dto.resumeContext,
      );

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        stream: false,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: dto.prompt },
        ],
        max_tokens: 1024,
        temperature: 0.7,
      });

      const content = completion.choices[0]?.message?.content ?? '';
      const responseId = completion.id;

      return {
        responseId,
        content,
        sessionId: dto.sessionId,
      };
    } catch (err) {
      this.logger.error('OpenAI API error', err);
      throw new ServiceUnavailableException(
        'AI service is temporarily unavailable. Please try again.',
      );
    }
  }

  /** Record thumbs up/down feedback */
  async submitFeedback(dto: AiFeedbackDto, user: RequestUser) {
    const promptHash = createHash('sha256')
      .update(`${dto.responseId}:${dto.sessionId}`)
      .digest('hex');

    await this.db.insert(aiFeedback).values({
      userId: user.id,
      resumeId: dto.resumeId ?? null,
      sectionKey: dto.sectionKey ?? null,
      promptHash,
      rating: dto.rating,
    });

    return { message: 'Feedback recorded. Thank you!' };
  }

  // ------------------------------------------------------------------ //
  //  PROMPT CONSTRUCTION
  // ------------------------------------------------------------------ //
  private buildSystemPrompt(
    sectionContext?: SectionKey,
    resumeContext?: Partial<ResumeSections>,
  ): string {
    const parts: string[] = [
      `You are an expert career coach and professional resume writer with 15+ years of experience helping students and early-career professionals land their dream jobs. Your writing is concise, impactful, and ATS-friendly.`,
      ``,
      `CORE GUIDELINES:`,
      `- Use strong action verbs (e.g., engineered, led, reduced, automated)`,
      `- Quantify achievements wherever possible (%, $, time saved, scale)`,
      `- Avoid first-person pronouns (I, me, my) — write in an implied first-person style`,
      `- Use industry-appropriate terminology`,
      `- Keep bullet points to 1-2 lines`,
      `- Ensure ATS compatibility (no tables, no fancy formatting)`,
    ];

    if (sectionContext) {
      parts.push(``, `CURRENT SECTION BEING EDITED: ${sectionContext.toUpperCase()}`);
      parts.push(this.getSectionGuidance(sectionContext));
    }

    if (resumeContext) {
      const contextStr = this.formatResumeContext(resumeContext);
      if (contextStr) {
        parts.push(``, `USER'S RESUME CONTEXT:`, contextStr);
      }
    }

    parts.push(
      ``,
      `Respond directly with improved content. If providing alternatives, number them clearly. Be actionable and specific.`,
    );

    return parts.join('\n');
  }

  private getSectionGuidance(section: SectionKey): string {
    const guidance: Record<SectionKey, string> = {
      contact: `For contact sections: ensure the headline/title is keyword-rich and tailored to the target role.`,
      summary: `For professional summaries: write 2-4 sentences. Lead with years of experience and key specialisation, then top 2-3 achievements, then career goal. Keep under 80 words.`,
      experience: `For work experience: write STAR-format bullet points (Situation/Task, Action, Result). Start each bullet with a strong action verb. Quantify results.`,
      education: `For education: suggest relevant coursework, honors, or GPA highlights if impressive (3.5+).`,
      skills: `For skills: suggest relevant technical and soft skills grouped by category. Prioritize skills matching common job descriptions in the user's field.`,
      projects: `For projects: focus on technologies used, scale/impact, and your specific contribution. Link to GitHub or live demos when possible.`,
    };
    return guidance[section] ?? '';
  }

  private formatResumeContext(context: Partial<ResumeSections>): string {
    const lines: string[] = [];

    if (context.contact) {
      const c = context.contact;
      if (c.fullName) lines.push(`Name: ${c.fullName}`);
      if (c.headline) lines.push(`Current Title: ${c.headline}`);
    }

    if (context.experience?.entries?.length) {
      const latest = context.experience.entries[0];
      if (latest) {
        lines.push(
          `Most Recent Role: ${latest.jobTitle ?? ''} at ${latest.company ?? ''}`,
        );
      }
    }

    if (context.education?.entries?.length) {
      const edu = context.education.entries[0];
      if (edu) {
        lines.push(`Education: ${edu.degree ?? ''} in ${edu.fieldOfStudy ?? ''} from ${edu.institution ?? ''}`);
      }
    }

    if (context.skills?.tags?.length) {
      lines.push(`Skills: ${context.skills.tags.slice(0, 10).join(', ')}`);
    }

    return lines.join('\n');
  }
}
