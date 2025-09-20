import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { RefreshToken } from './entities/refresh-token.entity';
import { User } from '../users/entities/user.entity';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    @InjectRepository(RefreshToken) private readonly tokensRepo: Repository<RefreshToken>,
    private readonly cfg: ConfigService,
  ) {}

  async validateUser(username: string, password: string): Promise<User> {
    const user = await this.users.findByUsername(username);
    if (!user || !user.isActive) throw new UnauthorizedException('Credenciales inválidas');
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Credenciales inválidas');
    return user;
  }

  private async createRefreshToken(user: User) {
    const raw = crypto.randomBytes(48).toString('hex');
    const hash = await bcrypt.hash(raw, 10);
    // Access TTL
    const accessTTL = this.expiresInSeconds();
    // Refresh = 24 * access
    const refreshMs = (accessTTL * 24) * 1000;
    const entity = this.tokensRepo.create({
      userId: user.id,
      tokenHash: hash,
      expiresAt: new Date(Date.now() + refreshMs),
    });
    await this.tokensRepo.save(entity);
    return { raw, entity };
  }

  async issueTokens(user: User) {
    const payload = { sub: user.id, username: user.username, role: user.role };
    const access_token = await this.jwt.signAsync(payload);
    const { raw: refresh_token } = await this.createRefreshToken(user);
    return {
      access_token,
      token_type: 'Bearer',
      expires_in: this.expiresInSeconds(),
      refresh_token,
    };
  }

  async refreshTokens(refresh_token: string) {
    if (!refresh_token) throw new BadRequestException('Falta refresh_token');
    const all = await this.tokensRepo.find();
    let match: RefreshToken | null = null;
    for (const t of all) {
      const ok = await bcrypt.compare(refresh_token, t.tokenHash);
      if (ok) { match = t; break; }
    }
    if (!match) throw new UnauthorizedException('Refresh token inválido');
    if (match.expiresAt.getTime() < Date.now()) {
      await this.tokensRepo.remove(match);
      throw new UnauthorizedException('Refresh token expirado');
    }
    const user = await this.users.findById(match.userId);
    if (!user || !user.isActive) throw new UnauthorizedException('Usuario inválido');
    await this.tokensRepo.remove(match); // rotación
    return this.issueTokens(user);
  }

  async revokeRefreshToken(refresh_token: string) {
    if (!refresh_token) return;
    const all = await this.tokensRepo.find();
    for (const t of all) {
      const ok = await bcrypt.compare(refresh_token, t.tokenHash);
      if (ok) { await this.tokensRepo.remove(t); return; }
    }
  }

  private expiresInSeconds(): number {
    const val = this.cfg.get<string>('JWT_EXPIRES_IN') || '1h';
    const m = /^([0-9]+)([smhd])$/.exec(val);
    if (!m) return 3600;
    const n = parseInt(m[1], 10);
    const unit = m[2];
    const map: any = { s: 1, m: 60, h: 3600, d: 86400 };
    return n * map[unit];
  }
}
