import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { SectionKey } from '@resumeapp/shared-types';

export class AiFeedbackDto {
  @ApiProperty()
  @IsString()
  responseId!: string;

  @ApiProperty()
  @IsString()
  sessionId!: string;

  @ApiProperty({ enum: [1, -1], description: '1 = thumbs up, -1 = thumbs down' })
  @IsIn([1, -1])
  rating!: 1 | -1;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resumeId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sectionKey?: SectionKey;
}
