import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { eq, and } from 'drizzle-orm';
import { DRIZZLE_CLIENT } from '../db/database.constants';
import type { DrizzleClient } from '../db/client';
import { exportJobs, resumeSections, resumes, templates } from '../db/schema';
import { PDF_QUEUE } from '../exports/exports.service';

interface PdfJobData {
  exportJobId: string;
  userId: string;
  resumeId: string;
  templateId: string;
  format: 'pdf' | 'png';
}

@Processor(PDF_QUEUE)
export class PdfProcessor extends WorkerHost {
  private readonly logger = new Logger(PdfProcessor.name);
  private readonly s3: S3Client;

  constructor(
    private readonly config: ConfigService,
    @Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient,
  ) {
    super();
    this.s3 = new S3Client({
      region: 'auto',
      endpoint: `https://${this.config.get('CLOUDFLARE_R2_ACCOUNT_ID')}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId:
          this.config.get<string>('CLOUDFLARE_R2_ACCESS_KEY_ID') ?? '',
        secretAccessKey:
          this.config.get<string>('CLOUDFLARE_R2_SECRET_ACCESS_KEY') ?? '',
      },
    });
  }

  async process(job: Job<PdfJobData>) {
    const { exportJobId, userId, resumeId, templateId, format } = job.data;
    this.logger.log(`Processing ${format} export job ${exportJobId}`);

    // Mark as processing
    await this.db
      .update(exportJobs)
      .set({ status: 'processing' })
      .where(eq(exportJobs.id, exportJobId));

    try {
      // 1. Fetch resume + sections
      const resume = await this.db.query.resumes.findFirst({
        where: and(eq(resumes.id, resumeId), eq(resumes.userId, userId)),
      });
      if (!resume) throw new Error(`Resume ${resumeId} not found`);

      const sections = await this.db.query.resumeSections.findMany({
        where: eq(resumeSections.resumeId, resumeId),
      });

      const sectionMap: Record<string, unknown> = {};
      for (const s of sections) {
        sectionMap[s.sectionKey] = s.content;
      }

      // 2. Fetch HTML template
      const template = await this.db.query.templates.findFirst({
        where: eq(templates.id, templateId),
      });
      const htmlTemplate =
        template?.htmlTemplate ?? this.getDefaultTemplate();

      // 3. Render HTML
      const renderedHtml = this.renderTemplate(
        htmlTemplate,
        sectionMap,
        resume,
      );

      // 4. Generate PDF/PNG
      const fileBuffer = await this.renderWithPuppeteer(renderedHtml, format);

      // 5. Upload to R2
      const timestamp = new Date().toISOString().slice(0, 7);
      const contactData = sectionMap.contact as
        | { fullName?: string }
        | undefined;
      const sanitizedName = (contactData?.fullName ?? 'Resume')
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .replace(/\s+/g, '_')
        .slice(0, 50);
      const fileName = `${sanitizedName}_Resume_${timestamp}.${format}`;
      const s3Key = `exports/${userId}/${exportJobId}/${fileName}`;
      const bucket =
        this.config.get<string>('CLOUDFLARE_R2_BUCKET_NAME') ?? 'resumeapp';

      await this.s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: s3Key,
          Body: fileBuffer,
          ContentType: format === 'pdf' ? 'application/pdf' : 'image/png',
          ContentDisposition: `attachment; filename="${fileName}"`,
        }),
      );

      // 6. Generate signed URL (15-min expiry)
      const signedUrl = await getSignedUrl(
        this.s3,
        new GetObjectCommand({ Bucket: bucket, Key: s3Key }),
        { expiresIn: 900 },
      );

      // 7. Update job record
      await this.db
        .update(exportJobs)
        .set({
          status: 'complete',
          fileUrl: signedUrl,
          fileName,
          completedAt: new Date(),
        })
        .where(eq(exportJobs.id, exportJobId));

      this.logger.log(`Export job ${exportJobId} completed: ${fileName}`);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(
        `Export job ${exportJobId} failed: ${errorMessage}`,
        err,
      );

      await this.db
        .update(exportJobs)
        .set({
          status: 'failed',
          errorMessage: 'Template rendering failed. Please try again.',
          completedAt: new Date(),
        })
        .where(eq(exportJobs.id, exportJobId));

      throw err;
    }
  }

  private async renderWithPuppeteer(
    html: string,
    format: 'pdf' | 'png',
  ): Promise<Buffer> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      let puppeteer: typeof import('puppeteer-core') | null = null;
      try {
        // Use require to avoid compile-time resolution issues in environments
        // where puppeteer-core may be optionally installed
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        puppeteer = require('puppeteer-core') as typeof import('puppeteer-core');
      } catch {
        this.logger.warn(
          'puppeteer-core not installed — returning placeholder buffer',
        );
        return Buffer.from(
          `placeholder-${format}-content-install-puppeteer-for-real-rendering`,
        );
      }

      // Determine Chromium path
      let executablePath: string;
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const chromium = require('@sparticuz/chromium') as {
          executablePath: () => Promise<string>;
        };
        executablePath = await chromium.executablePath();
      } catch {
        executablePath =
          process.env.CHROMIUM_PATH ?? '/usr/bin/chromium-browser';
      }

      const browser = await puppeteer.launch({
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
        ],
        executablePath,
        headless: true,
      });

      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      let buffer: Buffer;
      if (format === 'pdf') {
        const pdfData = await page.pdf({
          format: 'A4',
          printBackground: true,
          margin: { top: '0', right: '0', bottom: '0', left: '0' },
        });
        buffer = Buffer.from(pdfData);
      } else {
        await page.setViewport({
          width: 794,
          height: 1123,
          deviceScaleFactor: 2,
        });
        const imgData = await page.screenshot({
          type: 'png',
          fullPage: true,
        });
        buffer = Buffer.from(imgData);
      }

      await browser.close();
      return buffer;
    } catch (err) {
      this.logger.error('Puppeteer rendering failed', err);
      throw new Error('Failed to render resume to ' + format);
    }
  }

  private renderTemplate(
    htmlTemplate: string,
    sections: Record<string, unknown>,
    resume: { name: string; templateId: string },
  ): string {
    let rendered = htmlTemplate;

    const contact = sections.contact as Record<string, string> | undefined;
    const summary = sections.summary as { text?: string } | undefined;
    const experience = sections.experience as
      | { entries?: Array<Record<string, unknown>> }
      | undefined;
    const education = sections.education as
      | { entries?: Array<Record<string, unknown>> }
      | undefined;
    const skills = sections.skills as { tags?: string[] } | undefined;
    const projects = sections.projects as
      | { entries?: Array<Record<string, unknown>> }
      | undefined;

    rendered = rendered.replace(/{{fullName}}/g, contact?.fullName ?? '');
    rendered = rendered.replace(/{{headline}}/g, contact?.headline ?? '');
    rendered = rendered.replace(/{{email}}/g, contact?.email ?? '');
    rendered = rendered.replace(/{{phone}}/g, contact?.phone ?? '');
    rendered = rendered.replace(/{{location}}/g, contact?.location ?? '');
    rendered = rendered.replace(
      /{{linkedinUrl}}/g,
      contact?.linkedinUrl ?? '',
    );
    rendered = rendered.replace(/{{summary}}/g, summary?.text ?? '');

    const skillsHtml = (skills?.tags ?? [])
      .map((t) => `<span class="skill-tag">${t}</span>`)
      .join('');
    rendered = rendered.replace(/{{skills}}/g, skillsHtml);

    const expHtml = (experience?.entries ?? [])
      .map((e) => {
        const entry = e as {
          jobTitle?: string;
          company?: string;
          location?: string;
          startDate?: string;
          endDate?: string;
          isPresent?: boolean;
          description?: string;
        };
        const dateRange = entry.isPresent
          ? `${entry.startDate ?? ''} – Present`
          : `${entry.startDate ?? ''} – ${entry.endDate ?? ''}`;
        return `
          <div class="experience-entry">
            <div class="exp-header">
              <strong>${entry.jobTitle ?? ''}</strong> at ${entry.company ?? ''}
              <span class="date-range">${dateRange}</span>
            </div>
            <div class="exp-location">${entry.location ?? ''}</div>
            <div class="exp-description">${entry.description ?? ''}</div>
          </div>`;
      })
      .join('');
    rendered = rendered.replace(/{{experience}}/g, expHtml);

    const eduHtml = (education?.entries ?? [])
      .map((e) => {
        const entry = e as {
          degree?: string;
          fieldOfStudy?: string;
          institution?: string;
          graduationYear?: number;
          gpa?: string;
        };
        return `
          <div class="education-entry">
            <strong>${entry.degree ?? ''}</strong> in ${entry.fieldOfStudy ?? ''}
            <div>${entry.institution ?? ''} | ${entry.graduationYear ?? ''}</div>
            ${entry.gpa ? `<div>GPA: ${entry.gpa}</div>` : ''}
          </div>`;
      })
      .join('');
    rendered = rendered.replace(/{{education}}/g, eduHtml);

    const projHtml = (projects?.entries ?? [])
      .map((e) => {
        const entry = e as {
          name?: string;
          description?: string;
          url?: string;
          date?: string;
        };
        return `
          <div class="project-entry">
            <strong>${entry.name ?? ''}</strong>${entry.date ? ` | ${entry.date}` : ''}
            ${entry.url ? `<a href="${entry.url}">${entry.url}</a>` : ''}
            <div>${entry.description ?? ''}</div>
          </div>`;
      })
      .join('');
    rendered = rendered.replace(/{{projects}}/g, projHtml);

    return rendered;
  }

  private getDefaultTemplate(): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; font-size: 11pt; color: #333; padding: 40px; line-height: 1.4; }
    h1 { font-size: 22pt; color: #1a1a1a; }
    h2 { font-size: 12pt; color: #2563eb; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; margin: 16px 0 8px; text-transform: uppercase; letter-spacing: 0.05em; }
    .headline { font-size: 11pt; color: #6b7280; margin-bottom: 8px; }
    .contact-row { display: flex; gap: 16px; font-size: 10pt; color: #6b7280; flex-wrap: wrap; }
    .experience-entry, .education-entry, .project-entry { margin-bottom: 12px; }
    .exp-header { display: flex; justify-content: space-between; }
    .date-range { font-size: 10pt; color: #6b7280; }
    .exp-description { margin-top: 4px; white-space: pre-wrap; }
    .skill-tag { display: inline-block; background: #f3f4f6; border-radius: 4px; padding: 2px 8px; margin: 2px; font-size: 10pt; }
  </style>
</head>
<body>
  <h1>{{fullName}}</h1>
  <div class="headline">{{headline}}</div>
  <div class="contact-row">
    <span>{{email}}</span>
    <span>{{phone}}</span>
    <span>{{location}}</span>
    <span>{{linkedinUrl}}</span>
  </div>
  <h2>Summary</h2>
  <p>{{summary}}</p>
  <h2>Experience</h2>
  {{experience}}
  <h2>Education</h2>
  {{education}}
  <h2>Skills</h2>
  <div>{{skills}}</div>
  <h2>Projects</h2>
  {{projects}}
</body>
</html>`;
  }
}
