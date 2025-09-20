import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

@Public()
@Post('login')
@HttpCode(HttpStatus.OK)
// antes: @Throttle(5)  o  @Throttle(5, 60)
@Throttle({ default: { limit: 5, ttl: 60 } }) // 5 intentos cada 60s SOLO para este endpoint
async login(@Body() body: LoginDto) {
  const user = await this.auth.validateUser(body.username, body.password);
  return this.auth.issueTokens(user);
}

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() body: RefreshDto) {
    return this.auth.refreshTokens(body.refresh_token);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Body() body: RefreshDto) {
    await this.auth.revokeRefreshToken(body.refresh_token);
    return;
  }
}
