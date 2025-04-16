import { MailerService } from '@nestjs-modules/mailer';
import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';

@Processor('email-queue')
export class EmailQueueProcessor {
  private readonly logger = new Logger(EmailQueueProcessor.name);

  constructor(private readonly mailerService: MailerService) {}

  @Process('send-email')
  async handleSendEmail(
    job: Job<{
      to: string;
      subject: string;
      text?: string;
      html?: string;
      template?: string;
      context?: Record<string, any>;
    }>,
  ) {
    const { to, subject, text, html, template, context } = job.data;

    this.logger.debug(
      `Processando envio de e-mail para ${to} - Job ID: ${job.id}`,
    );

    try {
      const mailOptions: Record<string, any> = {
        to,
        subject,
      };

      if (template && context) {
        mailOptions.template = template;
        mailOptions.context = context;
      } else {
        mailOptions.text = text;
        mailOptions.html = html;
      }

      await this.mailerService.sendMail(mailOptions);
      this.logger.log(`E-mail enviado para ${to} - Job ID: ${job.id}`);
    } catch (error) {
      this.logger.error(
        `Erro ao enviar e-mail para ${to} - Job ID: ${job.id}: ${error.message}`,
      );
      throw error;
    }
  }
}
