import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { RefreshToken } from '../../auth/entities/refresh-token.entity';

export type UserRole = 'admin' | 'secretary' | 'participant';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 64 })
  username!: string;

  @Column()
  passwordHash!: string;

  @Column({ type: 'varchar', length: 20, default: 'participant' })
  role!: UserRole;

  @Column({ default: true })
  isActive!: boolean;

  @OneToMany(() => RefreshToken, (t) => t.user)
  refreshTokens!: RefreshToken[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
