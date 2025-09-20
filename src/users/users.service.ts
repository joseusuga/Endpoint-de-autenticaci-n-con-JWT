import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}

  findByUsername(username: string) {
    return this.repo.findOne({ where: { username } });
  }
  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }
  async createUser(username: string, passwordHash: string, role: string = 'admin') {
    const e = this.repo.create({ username, passwordHash, role: role as any });
    return this.repo.save(e);
  }
}
