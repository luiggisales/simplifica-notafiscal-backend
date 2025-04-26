import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bull';

@Injectable()
export class EmailQueueService {
  constructor(@InjectQueue('email-queue') private emailQueue: Queue) {}

  // Adiciona um job na fila de e-mails
  async addEmailJob(emailData: {
    to: string;
    subject: string;
    text?: string;
    html?: string;
    template?: string;
    context?: Record<string, any>;
  }) {
    await this.emailQueue.add('send-email', emailData, {
      attempts: 3,
      backoff: 5000,
    });
  }
}
