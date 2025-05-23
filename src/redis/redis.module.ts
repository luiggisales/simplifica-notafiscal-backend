import { Global, Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Redis from 'ioredis'; // Importar o ioredis para criar o cliente manualmente

@Global() // Torna o módulo global para evitar importações repetidas
@Module({
  imports: [ConfigModule.forRoot()],
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: (configService: ConfigService) => {
        const logger = new Logger('RedisModule');

        // Obtém as variáveis de ambiente
        const host = configService.get<string>('REDIS_HOST', 'localhost');
        const port = parseInt(
          configService.get<string>('REDIS_PORT', '6379'),
          10,
        );
        const db = parseInt(configService.get<string>('REDIS_DB', '0'), 10);
        const password = configService.get<string>('REDIS_PASSWORD');

        // Validação das variáveis obrigatórias
        if (!host || isNaN(port)) {
          throw new Error(
            'REDIS_HOST e REDIS_PORT devem ser definidos corretamente.',
          );
        }

        // Loga a configuração (sem a senha, por segurança)
        logger.log(`Conectando ao Redis: ${host}:${port}, DB: ${db}`);
        if (password) {
          logger.log('Autenticação do Redis habilitada.');
        } else {
          logger.log('Autenticação do Redis desabilitada.');
        }

        // Cria o cliente Redis
        const client = new Redis({
          host,
          port,
          db,
          password: password || undefined,
          connectTimeout: 10000,
          maxRetriesPerRequest: 3,
          retryStrategy: (times: number) => {
            if (times > 10) {
              logger.error(
                'Máximo de tentativas de reconexão atingido. Desistindo.',
              );
              return null;
            }
            return 2000;
          },
          reconnectOnError: (err: Error) => {
            logger.error(`Erro de conexão com o Redis: ${err.message}`);
            return true;
          },
        });

        // Adiciona eventos de monitoramento
        client.on('connect', () => {
          logger.log('Conexão com o Redis estabelecida com sucesso.');
        });
        client.on('error', (err) => {
          logger.error(`Erro no cliente Redis: ${err.message}`);
        });
        client.on('ready', () => {
          logger.log('Redis está pronto para uso.');
        });
        client.on('end', () => {
          logger.warn('Conexão com o Redis encerrada.');
        });

        return client;
      },
      inject: [ConfigService],
    },
  ],
  exports: ['REDIS_CLIENT'], // Exporta o cliente Redis para outros módulos
})
export class RedisModule {}
