import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ExportsService } from './exports.service';
import { CreateExportDto } from './dto/create-export.dto';
import { CurrentUser, RequestUser } from '../common/decorators/current-user.decorator';

@ApiTags('exports')
@ApiBearerAuth()
@Controller('exports')
export class ExportsController {
  constructor(private readonly exportsService: ExportsService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Enqueue a PDF or PNG export job' })
  @ApiResponse({ status: 202, description: 'Export job queued' })
  createExport(
    @CurrentUser() user: RequestUser,
    @Body() dto: CreateExportDto,
  ) {
    return this.exportsService.createExport(user, dto);
  }

  @Get('history')
  @ApiOperation({ summary: "List user's recent exports (last 10)" })
  getExportHistory(@CurrentUser() user: RequestUser) {
    return this.exportsService.getExportHistory(user);
  }

  @Get(':jobId')
  @ApiOperation({ summary: 'Poll export job status' })
  @ApiResponse({ status: 200, description: 'Job status returned' })
  getExportStatus(
    @Param('jobId') jobId: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.exportsService.getExportStatus(jobId, user);
  }
}
