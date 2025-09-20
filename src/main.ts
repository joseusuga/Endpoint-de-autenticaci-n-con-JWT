import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { ConfigService } from '@nestjs/config';
import { HttpExceptionFilter } from './shared/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.enableCors();

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  }));

  app.useGlobalFilters(new HttpExceptionFilter());

  const cfg = app.get(ConfigService);
  const port = cfg.get<number>('APP_PORT') || 3000;
  const prefix = cfg.get<string>('GLOBAL_PREFIX') || 'api';
  const version = cfg.get<number>('API_VERSION') || 1;
  app.setGlobalPrefix(`${prefix}/v${version}`);

  await app.listen(port);
  console.log(`🚀 API running on port ${port}`);
}
bootstrap();
