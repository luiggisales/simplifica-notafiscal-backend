import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { EmailService } from '../email.service';

@Processor('email-queue')
export class EmailQueueProcessor {
  private readonly logger = new Logger(EmailQueueProcessor.name);

  constructor(private readonly emailService: EmailService) {}

  // Processa o job de envio de e-mail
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
      // Define as opções de e-mail
      const mailOptions = {
        to,
        subject,
      };

      // Adiciona o template e contexto se estiverem presentes
      if (template && context) {
        mailOptions['template'] = template;
        mailOptions['context'] = context;
      } else {
        mailOptions['text'] = text;
        mailOptions['html'] = html;
      }

      // Envia o e-mail via EmailService
      await this.emailService.sendEmail(mailOptions);
      this.logger.log(`E-mail enviado para ${to} - Job ID: ${job.id}`);
    } catch (error) {
      this.logger.error(
        `Erro ao enviar e-mail para ${to} - Job ID: ${job.id}: ${error.message}`,
      );
      throw error;
    }
  }
}
