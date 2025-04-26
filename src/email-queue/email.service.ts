/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable, Logger } from '@nestjs/common';
import * as formData from 'form-data'; // Para enviar via Mailgun
import * as fs from 'fs';
import * as handlebars from 'handlebars';
import Mailgun from 'mailgun.js'; // Importando Mailgun.js
import * as nodemailer from 'nodemailer'; // Importando Nodemailer para desenvolvimento (Mailpit)
import { Transporter } from 'nodemailer';
import * as path from 'path';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private mgClient: any;
  private smtpTransporter: Transporter;

  constructor() {
    const isProduction = process.env.NODE_ENV === 'production';

    if (isProduction) {
      // Configuração Mailgun
      const mailgun = new Mailgun(formData as any); // Usando o formData
      this.mgClient = mailgun.client({
        username: 'api',
        key: process.env.MAILGUN_API_KEY as string,
      });
    } else {
      // Configuração Mailpit (usando Nodemailer)
      this.smtpTransporter = nodemailer.createTransport({
        host: process.env.MAIL_HOST || 'localhost', // Mailpit geralmente roda no localhost
        port: Number(process.env.MAIL_PORT || 1025), // Porta padrão do Mailpit
        secure: false, // Não usa TLS para Mailpit
        tls: {
          rejectUnauthorized: false, // Desativa a verificação de certificado
        },
      });
    }
  }

  /**
   * Compila um template Handlebars e retorna o HTML gerado.
   * @param templateName Nome do template a ser utilizado.
   * @param context Dados a serem inseridos no template.
   * @returns O conteúdo HTML gerado a partir do template.
   */
  private compileTemplate(
    templateName: string,
    context: Record<string, any>,
  ): string {
    const templatePath = path.join(
      process.cwd(),
      'src/email-queue/templates',
      `${templateName}.hbs`,
    );

    // Verifica se o template existe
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

  /**
   * Envia um e-mail usando o Mailgun (em produção) ou o Nodemailer (em desenvolvimento).
   * @param mailOptions Opções do e-mail.
   * @returns Resultado do envio.
   */
  async sendEmail(mailOptions: {
    to: string;
    subject: string;
    text?: string;
    html?: string;
    template?: string;
    context?: Record<string, any>;
  }) {
    const { to, subject, template, context, text, html } = mailOptions;
    const sender = `${process.env.MAIL_FROM_NAME} <${process.env.MAIL_FROM_ADDRESS}>`;

    // Se um template for fornecido, compila o HTML do template
    const emailHtml =
      template && context ? this.compileTemplate(template, context) : html;

    try {
      if (process.env.NODE_ENV === 'production') {
        const domain = process.env.MAILGUN_DOMAIN;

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
        // Envia via Mailpit (Nodemailer) em desenvolvimento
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
