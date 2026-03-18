import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TemplatesService } from './templates.service';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('templates')
@ApiBearerAuth()
@Controller('templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'List all active templates' })
  @ApiResponse({ status: 200, description: 'Templates list' })
  listTemplates() {
    return this.templatesService.listTemplates();
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a single template by ID' })
  getTemplate(@Param('id') id: string) {
    return this.templatesService.getTemplate(id);
  }
}
