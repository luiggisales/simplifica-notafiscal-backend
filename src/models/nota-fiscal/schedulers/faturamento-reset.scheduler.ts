import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from 'src/prisma/prisma.service';
import { NFSeService } from '../servico/nfse.service';

@Injectable()
export class FaturamentoResetScheduler {
  private readonly logger = new Logger(FaturamentoResetScheduler.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly nfseService: NFSeService,
  ) {}

  @Cron(CronExpression.EVERY_YEAR) // Executa todo 1º de janeiro às 00:00
  async handleFaturamentoReset() {
    this.logger.log(
      'Iniciando reset do faturamento para todos os contribuintes...',
    );
    try {
      const contribuintes = await this.prisma.contribuinte.findMany();

      for (const contribuinte of contribuintes) {
        await this.nfseService.resetFaturamento(contribuinte.id);
        this.logger.log(
          `Faturamento resetado para o contribuinte ${contribuinte.id}`,
        );
      }
      this.logger.log('Reset do faturamento concluído com sucesso.');
    } catch (error) {
      this.logger.error(`Erro ao resetar faturamento: ${error.message}`);
    }
  }
}
