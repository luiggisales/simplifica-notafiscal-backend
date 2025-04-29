/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as formData from 'form-data';
import * as fs from 'fs';
import * as handlebars from 'handlebars';
import Mailgun from 'mailgun.js';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';
import * as path from 'path';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private mgClient: any;
  private smtpTransporter: Transporter;

  constructor(private readonly configService: ConfigService) {
    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';

    if (isProduction) {
      const mailgunInstance = new Mailgun(formData as any);
      this.mgClient = mailgunInstance.client({
        username: 'api',
        key: this.configService.get<string>('MAILGUN_API_KEY') as string,
      });
    } else {
      this.smtpTransporter = nodemailer.createTransport({
        host: this.configService.get<string>('MAIL_HOST', 'localhost'),
        port: Number(this.configService.get<string>('MAIL_PORT', '1025')),
        secure: false,
        tls: {
          rejectUnauthorized: false,
        },
      });
    }
  }

  private compileTemplate(
    templateName: string,
    context: Record<string, any>,
  ): string {
    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';
    // Em produção, os templates estão em dist/src/email-queue/templates
    // Em desenvolvimento, os templates estão em src/email-queue/templates
    const templateDir = isProduction
      ? path.join(__dirname, 'templates') // __dirname aponta para dist/src/email-queue, então subimos e ajustamos
      : path.join(__dirname, '..', '..', 'email-queue', 'templates'); // Em desenvolvimento, ajustamos para src/email-queue/templates
    const templatePath = path.join(templateDir, `${templateName}.hbs`);

    this.logger.debug(`Procurando template em: ${templatePath}`);

    if (!fs.existsSync(templatePath)) {
      this.logger.error(
        `Template "${templateName}.hbs" não encontrado em ${templatePath}`,
      );
      throw new Error(`Template de e-mail "${templateName}" não encontrado.`);
    }

    try {
      const templateContent = fs.readFileSync(templatePath, 'utf8');
      const compiledTemplate = handlebars.compile(templateContent);
      return compiledTemplate(context);
    } catch (err) {
      this.logger.error(
        `Erro ao compilar o template "${templateName}": ${err.message}`,
      );
      throw new Error(`Erro ao processar o template "${templateName}".`);
    }
  }

  async sendEmail(mailOptions: {
    to: string;
    subject: string;
    text?: string;
    html?: string;
    template?: string;
    context?: Record<string, any>;
  }) {
    const { to, subject, template, context, text, html } = mailOptions;
    const sender = `"${this.configService.get<string>('MAIL_FROM_NAME', 'Simplifica Nota Fiscal')}" <${this.configService.get<string>('MAIL_FROM_ADDRESS', 'no-reply@mail.simplificanotafiscal.com.br')}>`;

    const emailHtml =
      template && context ? this.compileTemplate(template, context) : html;

    try {
      if (this.configService.get<string>('NODE_ENV') === 'production') {
        const domain = this.configService.get<string>('MAILGUN_DOMAIN');

        if (!domain) {
          throw new Error('MAILGUN_DOMAIN não está configurado.');
        }

        const result = await this.mgClient.messages.create(domain, {
          from: sender,
          to,
          subject,
          html: emailHtml,
        });

        this.logger.log(`(Mailgun) E-mail enviado para ${to}: ${result.id}`);
        return result;
      } else {
        const info = await this.smtpTransporter.sendMail({
          from: sender,
          to,
          subject,
          text,
          html: emailHtml,
        });

        this.logger.log(`(SMTP) E-mail enviado para ${to}: ${info.messageId}`);
        return info;
      }
    } catch (error) {
      this.logger.error(`Erro ao enviar e-mail para ${to}: ${error.message}`);
      throw error;
    }
  }
}
