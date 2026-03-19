import { IsIn, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import type { ExportFormat } from '@resumeapp/shared-types';

export class CreateExportDto {
  @ApiProperty({ description: 'Resume ID to export' })
  @IsUUID()
  resumeId!: string;

  @ApiProperty({ enum: ['pdf', 'png'] })
  @IsIn(['pdf', 'png'])
  format!: ExportFormat;
}
