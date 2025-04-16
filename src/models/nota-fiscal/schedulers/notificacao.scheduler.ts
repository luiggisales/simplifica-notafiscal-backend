import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { NotificacaoService } from 'src/notificacao/notificacao.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class NotificacaoScheduler {
  private readonly logger = new Logger(NotificacaoScheduler.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificacaoService: NotificacaoService,
  ) {}

  // Data de aniversário do contribuinte
  // @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT) // Executa todos os dias à meia-noite
  // async verificarAniversarios() {
  //   this.logger.log('Verificando aniversários dos contribuintes...');
  //   try {
  //     const hoje = new Date();
  //     const dia = hoje.getDate();
  //     const mes = hoje.getMonth() + 1;

  //     const contribuintes = await this.prisma.contribuinte.findMany({
  //       where: {
  //         dataNascimento: {
  //           not: null,
  //         },
  //       },
  //     });

  //     for (const contribuinte of contribuintes) {
  //       const dataNascimento = contribuinte.dataNascimento as Date;
  //       if (
  //         dataNascimento.getDate() === dia &&
  //         dataNascimento.getMonth() + 1 === mes
  //       ) {
  //         await this.notificacaoService.criarNotificacao(
  //           contribuinte.id,
  //           'ANIVERSARIO',
  //           `Parabéns, ${contribuinte.nome}! Desejamos um feliz aniversário!`,
  //         );
  //         this.logger.log(
  //           `Notificação de aniversário enviada para contribuinte ${contribuinte.id}`,
  //         );
  //       }
  //     }
  //   } catch (error) {
  //     this.logger.error(`Erro ao verificar aniversários: ${error.message}`);
  //   }
  // }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT) // Executa todos os dias à meia-noite
  async verificarVencimentoDAS() {
    this.logger.log('Verificando vencimentos de DAS...');
    try {
      const hoje = new Date();
      const amanha = new Date(hoje);
      amanha.setDate(hoje.getDate() + 1);

      // Simulação: suponha que o DAS vence no dia 20 de cada mês
      const diaVencimentoDAS = 20;
      if (amanha.getDate() === diaVencimentoDAS) {
        const contribuintes = await this.prisma.contribuinte.findMany();
        for (const contribuinte of contribuintes) {
          await this.notificacaoService.criarNotificacao(
            contribuinte.id,
            'VENCIMENTO_DAS',
            `Seu DAS vence amanhã (${amanha.toLocaleDateString('pt-BR')})! Não se esqueça de pagar.`,
          );
          this.logger.log(
            `Notificação de vencimento de DAS enviada para contribuinte ${contribuinte.id}`,
          );
        }
      }
    } catch (error) {
      this.logger.error(
        `Erro ao verificar vencimentos de DAS: ${error.message}`,
      );
    }
  }

  // Exemplo para vencimento de mensalidade (você pode ajustar conforme sua lógica)
  // @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  // async verificarVencimentoMensalidade() {
  //   this.logger.log('Verificando vencimentos de mensalidade...');
  //   try {
  //     const hoje = new Date();
  //     const daquiATresDias = new Date(hoje);
  //     daquiATresDias.setDate(hoje.getDate() + 3);

  //     // Simulação: suponha que a mensalidade vence no dia 10 de cada mês
  //     const diaVencimentoMensalidade = 10;
  //     if (daquiATresDias.getDate() === diaVencimentoMensalidade) {
  //       const contribuintes = await this.prisma.contribuinte.findMany();
  //       for (const contribuinte of contribuintes) {
  //         await this.notificacaoService.criarNotificacao(
  //           contribuinte.id,
  //           'MENSALIDADE',
  //           `Sua mensalidade da plataforma vence em 3 dias (${daquiATresDias.toLocaleDateString('pt-BR')})!`,
  //         );
  //         this.logger.log(
  //           `Notificação de vencimento de mensalidade enviada para contribuinte ${contribuinte.id}`,
  //         );
  //       }
  //     }
  //   } catch (error) {
  //     this.logger.error(
  //       `Erro ao verificar vencimentos de mensalidade: ${error.message}`,
  //     );
  //   }
  // }
}
