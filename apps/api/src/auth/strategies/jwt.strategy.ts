import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { RequestUser } from '../../common/decorators/current-user.decorator';

interface SupabaseJwtPayload {
  sub: string;
  email: string;
  app_metadata?: { tier?: 'free' | 'pro' };
  user_metadata?: { tier?: 'free' | 'pro' };
  role?: string;
  aud?: string;
  exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      // Supabase signs JWTs with the JWT secret (HS256)
      secretOrKey: config.getOrThrow<string>('SUPABASE_JWT_SECRET'),
    });
  }

  validate(payload: SupabaseJwtPayload): RequestUser {
    if (!payload.sub) {
      throw new UnauthorizedException('Invalid token payload');
    }
    const tier =
      payload.app_metadata?.tier ??
      payload.user_metadata?.tier ??
      'free';

    return {
      id: payload.sub,
      email: payload.email ?? '',
      tier: tier as 'free' | 'pro',
    };
  }
}
