import { IsArray, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import type { SectionKey } from '@resumeapp/shared-types';

export class UpdateResumeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  templateId?: string;

  @ApiPropertyOptional({
    description: 'New section order array',
    example: ['contact', 'summary', 'experience', 'education', 'skills', 'projects'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  sectionOrder?: SectionKey[];
}
