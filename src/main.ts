import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as cookieParser from 'cookie-parser';
import * as dotenv from 'dotenv';
import 'dotenv/config';
import * as expressHbs from 'express-handlebars';
import { join } from 'path';
import { AppModule } from './app.module';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);
  
  app.setGlobalPrefix('api')

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: [
      process.env.FRONTEND_URL as string,
      'http://localhost:3001',
      'http://192.168.18.157:3001/',
    ],
    credentials: true,
  });
  app.use(cookieParser(process.env.COOKIE_SECRET as string));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Configura o diretório de assets estáticos
  app.useStaticAssets(join(__dirname, '..', 'public'), {
    prefix: '/public/',
  });

  // Configura o diretório de views (templates)
  const isProduction = process.env.NODE_ENV === 'production';
  const viewsDir = isProduction
    ? join(__dirname, '..', 'src', 'email-queue', 'templates') // Em produção, usa dist/src/email-queue/templates
    : join(__dirname, '..', '..', 'src', 'email-queue', 'templates'); // Em desenvolvimento, usa src/email-queue/templates

  app.setBaseViewsDir(viewsDir);

  // Configura o Handlebars como engine de renderização
  app.engine(
    'hbs',
    expressHbs.engine({
      extname: '.hbs',
      defaultLayout: false, // Desativa layouts padrão
    }),
  );
  app.setViewEngine('hbs');

  await app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}
void bootstrap();
