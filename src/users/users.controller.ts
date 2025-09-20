import { Controller, Get, Req } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('users')
export class UsersController {
  @Get('me')
  @Roles('admin', 'secretary', 'participant')
  me(@Req() req: any) {
    return { user: req.user };
  }
}
