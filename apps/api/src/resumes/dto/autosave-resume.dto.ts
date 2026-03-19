import { IsInt, IsObject, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { ResumeSections } from '@resumeapp/shared-types';

export class AutosaveResumeDto {
  @ApiPropertyOptional({
    description: 'Partial section content map — only include changed sections',
  })
  @IsOptional()
  @IsObject()
  sections?: Partial<ResumeSections>;

  @ApiProperty({ description: 'Current client-side version for optimistic concurrency' })
  @IsInt()
  @Min(1)
  version!: number;
}
