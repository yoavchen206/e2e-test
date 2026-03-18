import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateResumeDto {
  @ApiPropertyOptional({ default: 'My Resume' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ default: 'T01' })
  @IsOptional()
  @IsString()
  templateId?: string;
}
