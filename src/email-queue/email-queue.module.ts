import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { join } from 'path';
import { EmailQueueProcessor } from './email-queue.processor/email-queue.processor';
import { EmailQueueService } from './email-queue.service';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const password = configService.get<string>('REDIS_PASSWORD');
        console.log('Bull Redis Config:', {
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
          password: password || 'No password provided',
          db: configService.get<number>('REDIS_DB', 0),
        });
        return {
          redis: {
            host: configService.get<string>('REDIS_HOST', 'localhost'),
            port: configService.get<number>('REDIS_PORT', 6379),
            password: password && password !== 'null' ? password : undefined,
            db: configService.get<number>('REDIS_DB', 0),
            retryStrategy: (times: number) => {
              if (times > 10) {
                return null;
              }
              return 2000;
            },
            reconnectOnError: (err: Error) => {
              console.error('Redis connection error (Bull):', err.message);
              return true;
            },
          },
        };
      },
      inject: [ConfigService],
    }),
    BullModule.registerQueue({
      name: 'email-queue',
    }),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        transport: {
          host: configService.get<string>('MAIL_HOST', 'localhost'),
          port: configService.get<number>('MAIL_PORT', 1025),
          secure: configService.get<string>('MAIL_ENCRYPTION') === 'tls',
          auth:
            configService.get<string>('MAIL_USERNAME') &&
            configService.get<string>('MAIL_PASSWORD')
              ? {
                  user: configService.get<string>('MAIL_USERNAME'),
                  pass: configService.get<string>('MAIL_PASSWORD'),
                }
              : undefined,
        },
        defaults: {
          from: `"${configService.get<string>('MAIL_FROM_NAME', 'Simplifica Nota Fiscal')}" <${configService.get<string>('MAIL_FROM_ADDRESS', 'simplificanotafiscal@gmail.com')}>`,
        },
        template: {
          dir: join(process.cwd(), 'src/email-queue/templates'),
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [EmailQueueService, EmailQueueProcessor],
  exports: [EmailQueueService],
})
export class EmailQueueModule {}
