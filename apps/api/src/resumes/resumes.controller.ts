import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ResumesService } from './resumes.service';
import { CreateResumeDto } from './dto/create-resume.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { AutosaveResumeDto } from './dto/autosave-resume.dto';
import { CurrentUser, RequestUser } from '../common/decorators/current-user.decorator';

@ApiTags('resumes')
@ApiBearerAuth()
@Controller('resumes')
export class ResumesController {
  constructor(private readonly resumesService: ResumesService) {}

  @Get()
  @ApiOperation({ summary: "List user's resumes (paginated)" })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listResumes(
    @CurrentUser() user: RequestUser,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.resumesService.listResumes(user, page, Math.min(limit, 50));
  }

  @Post()
  @ApiOperation({ summary: 'Create a new resume' })
  @ApiResponse({ status: 201, description: 'Resume created' })
  createResume(
    @CurrentUser() user: RequestUser,
    @Body() dto: CreateResumeDto,
  ) {
    return this.resumesService.createResume(user, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single resume with all sections' })
  getResume(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.resumesService.getResume(id, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update resume metadata (name, template, section order)' })
  updateResume(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
    @Body() dto: UpdateResumeDto,
  ) {
    return this.resumesService.updateResume(id, user, dto);
  }

  @Patch(':id/autosave')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Partial section content update (debounced auto-save)' })
  autosave(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
    @Body() dto: AutosaveResumeDto,
  ) {
    return this.resumesService.autosave(id, user, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Soft-delete a resume (7-day recovery window)' })
  deleteResume(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.resumesService.deleteResume(id, user);
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restore a soft-deleted resume (within 7 days)' })
  restoreResume(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.resumesService.restoreResume(id, user);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate a resume (deep copy)' })
  duplicateResume(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.resumesService.duplicateResume(id, user);
  }

  @Get(':id/snapshots')
  @ApiOperation({ summary: 'List available auto-save snapshots (max 5)' })
  listSnapshots(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.resumesService.listSnapshots(id, user);
  }

  @Post(':id/snapshots/restore/:snapshotId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restore resume to a specific snapshot' })
  restoreSnapshot(
    @Param('id') id: string,
    @Param('snapshotId') snapshotId: string,
    @CurrentUser() user: RequestUser,
  ) {
    return this.resumesService.restoreSnapshot(id, snapshotId, user);
  }
}
