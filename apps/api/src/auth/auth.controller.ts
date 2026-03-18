import {
  Controller,
  Post,
  Get,
  Delete,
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
import { AuthService } from './auth.service';
import { ProfileSyncDto } from './dto/profile-sync.dto';
import { CurrentUser, RequestUser } from '../common/decorators/current-user.decorator';

@ApiTags('auth')
@ApiBearerAuth()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('profile-sync')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sync Supabase user to our users table on first login' })
  @ApiResponse({ status: 200, description: 'User profile synced successfully' })
  async profileSync(
    @Body() dto: ProfileSyncDto,
    @CurrentUser() user: RequestUser,
  ) {
    // Use the JWT subject as the authoritative ID (prevents spoofing)
    return this.authService.profileSync({ ...dto, id: user.id, email: user.email });
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current authenticated user profile' })
  @ApiResponse({ status: 200, description: 'User profile returned' })
  getMe(@CurrentUser() user: RequestUser) {
    return this.authService.getMe(user);
  }

  @Delete('account')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Initiate GDPR account deletion (30-day window)' })
  @ApiResponse({ status: 200, description: 'Account deletion scheduled' })
  deleteAccount(@CurrentUser() user: RequestUser) {
    return this.authService.deleteAccount(user);
  }
}
