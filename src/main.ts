import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as cookieParser from 'cookie-parser';
import * as dotenv from 'dotenv';
import 'dotenv/config';
import * as expressHbs from 'express-handlebars';
import helmet from 'helmet';
import { join } from 'path';
import { AppModule } from './app.module';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);

  // Adicionar cabeçalhos de segurança com helmet
  app.use(helmet());

  // Configurar HSTS (Strict-Transport-Security)
  app.use(
    helmet.hsts({
      maxAge: 31536000, // 1 ano em segundos
      includeSubDomains: true,
      preload: true,
    }),
  );

  // Configurar Content-Security-Policy
  app.use(
    helmet.contentSecurityPolicy({
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: [
          "'self'",
          'data:',
          `${configService.get<string>('FRONTEND_URL')}`,
        ],
      },
    }),
  );

  // Configurar X-Frame-Options
  app.use(helmet.frameguard({ action: 'deny' }));

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: [
      process.env.FRONTEND_URL as string,
      'http://localhost:3001',
      'http://192.168.18.157:3001/',
    ],
    credentials: true,
  });
  app.set('trust proxy', 1); // Configura o NestJS para confiar no proxy reverso

  // Configura o cookie-parser
  app.use(cookieParser(process.env.COOKIE_SECRET as string));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: false, // ✅ Aceita propriedades não mapeadas no DTO
      forbidNonWhitelisted: false, // ✅ Não lança erro ao receber campos extras
      transform: true, // ✅ Transforma os tipos automaticamente
    }),
  );

  // Configura o diretório de assets estáticos
  app.useStaticAssets(join(process.cwd(), 'public'), {
    prefix: '/public/',
  });

  // Configura o diretório de views (templates)
  const viewsDir = join(process.cwd(), 'public', 'templates');

  app.setBaseViewsDir(viewsDir);

  // Configura o Handlebars como engine de renderização
  app.engine(
    'hbs',
    expressHbs.engine({
      extname: '.hbs',
      defaultLayout: false,
    }),
  );
  app.setViewEngine('hbs');

  // Habilitar parsing de JSON no corpo da requisição
  app.use((req, res, next) => {
    if (req.headers['content-type']?.includes('application/json')) {
      req.body = JSON.parse(req.body || '{}');
    }
    next();
  });

  await app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}
void bootstrap();
