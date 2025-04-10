import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import * as cookieParser from 'cookie-parser';
import * as dotenv from 'dotenv';
import 'dotenv/config';
import { AppModule } from './app.module';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);

  app.enableCors({
    origin: [
      process.env.FRONTEND_URL,
      'http://localhost:3001',
      'http://192.168.18.157:3001/',
    ],
    credentials: true,
  });
  app.use(cookieParser(process.env.COOKIE_SECRET as string));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Remove campos que não estão no DTO
      forbidNonWhitelisted: true, // Lança erro se houver campos não permitidos
      transform: true, // Transforma os dados pro tipo correto (ex.: string pra number)
    }),
  );
  await app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}
void bootstrap();
