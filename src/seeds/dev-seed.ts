import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env' });
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { RefreshToken } from '../auth/entities/refresh-token.entity';

const ds = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '3306', 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [User, RefreshToken],
  synchronize: true,
});

async function run() {
  await ds.initialize();
  const repo = ds.getRepository(User);
  const exists = await repo.findOne({ where: { username: 'admin' } });
  if (!exists) {
    const passwordHash = await bcrypt.hash('Admin123!', 10);
    const user = repo.create({ username: 'admin', passwordHash, role: 'admin' });
    await repo.save(user);
    console.log('✅ Usuario admin creado: admin / Admin123!');
  } else {
    console.log('ℹ️ Usuario admin ya existe');
  }
  await ds.destroy();
}

run().catch((e) => { console.error(e); process.exit(1); });
