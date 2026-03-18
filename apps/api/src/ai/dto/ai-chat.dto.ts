import { IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { SectionKey, ResumeSections } from '@resumeapp/shared-types';

export class AiChatDto {
  @ApiProperty({ description: 'User prompt / instruction' })
  @IsString()
  @MaxLength(2000)
  prompt!: string;

  @ApiPropertyOptional({ description: 'The resume section being edited' })
  @IsOptional()
  @IsString()
  sectionContext?: SectionKey;

  @ApiPropertyOptional({ description: 'Partial resume context injected into system prompt' })
  @IsOptional()
  @IsObject()
  resumeContext?: Partial<ResumeSections>;

  @ApiProperty({ description: 'Session ID for conversation continuity' })
  @IsString()
  sessionId!: string;
}
