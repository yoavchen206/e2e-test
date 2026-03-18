import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { InspirationService } from './inspiration.service';
import { CurrentUser, RequestUser } from '../common/decorators/current-user.decorator';
import type { InspirationCategory } from '@resumeapp/shared-types';

@ApiTags('inspiration')
@ApiBearerAuth()
@Controller('inspiration')
export class InspirationController {
  constructor(private readonly inspirationService: InspirationService) {}

  @Get()
  @ApiOperation({ summary: 'List inspiration items (filtered, paginated)' })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listItems(
    @CurrentUser() user: RequestUser,
    @Query('category') category?: InspirationCategory,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
  ) {
    return this.inspirationService.listItems(user, category, page, Math.min(limit ?? 20, 50));
  }

  @Get('saved')
  @ApiOperation({ summary: "List user's bookmarked inspiration items" })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getSavedItems(
    @CurrentUser() user: RequestUser,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
  ) {
    return this.inspirationService.getSavedItems(user, page, Math.min(limit ?? 20, 50));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single inspiration item detail' })
  getItem(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.inspirationService.getItem(id, user);
  }

  @Post(':id/save')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bookmark an inspiration item' })
  @ApiResponse({ status: 200, description: 'Item bookmarked' })
  saveItem(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.inspirationService.saveItem(id, user);
  }

  @Delete(':id/save')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove a bookmark' })
  @ApiResponse({ status: 200, description: 'Bookmark removed' })
  unsaveItem(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.inspirationService.unsaveItem(id, user);
  }
}
