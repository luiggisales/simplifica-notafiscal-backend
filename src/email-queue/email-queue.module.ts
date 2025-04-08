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
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
        },
      }),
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
