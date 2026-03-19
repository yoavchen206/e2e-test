import {
  Controller,
  Post,
  Body,
  Sse,
  Headers,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Observable } from 'rxjs';
import { AiService } from './ai.service';
import { AiChatDto } from './dto/ai-chat.dto';
import { AiFeedbackDto } from './dto/ai-feedback.dto';
import { AiRateLimitGuard } from './ai-rate-limit.guard';
import { CurrentUser, RequestUser } from '../common/decorators/current-user.decorator';

@ApiTags('ai')
@ApiBearerAuth()
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  /**
   * POST /ai/chat
   * If client sends Accept: text/event-stream → streaming SSE response
   * Otherwise → JSON response with full content
   */
  @Post('chat')
  @UseGuards(AiRateLimitGuard)
  @ApiOperation({ summary: 'Send a prompt and receive AI-generated resume advice' })
  @ApiResponse({ status: 200, description: 'AI response (SSE stream or JSON)' })
  @ApiResponse({ status: 429, description: 'Rate limit exceeded' })
  chat(
    @Body() dto: AiChatDto,
    @CurrentUser() user: RequestUser,
    @Headers('accept') accept: string,
  ): Observable<MessageEvent> | Promise<unknown> {
    if (accept?.includes('text/event-stream')) {
      return this.aiService.chatStream(dto, user);
    }
    return this.aiService.chat(dto, user);
  }

  /**
   * POST /ai/chat (SSE-specific route)
   * Explicit SSE endpoint for clients that can't set Accept headers easily.
   */
  @Sse('chat/stream')
  @UseGuards(AiRateLimitGuard)
  @ApiOperation({ summary: 'Stream AI chat response as Server-Sent Events' })
  chatStream(
    @Body() dto: AiChatDto,
    @CurrentUser() user: RequestUser,
  ): Observable<MessageEvent> {
    return this.aiService.chatStream(dto, user);
  }

  @Post('feedback')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit thumbs-up/down rating for an AI response' })
  @ApiResponse({ status: 200, description: 'Feedback recorded' })
  submitFeedback(
    @Body() dto: AiFeedbackDto,
    @CurrentUser() user: RequestUser,
  ) {
    return this.aiService.submitFeedback(dto, user);
  }
}
