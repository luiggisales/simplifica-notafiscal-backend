import { RedisModule as IORedisModule } from '@nestjs-modules/ioredis';
import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    IORedisModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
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

        return {
          type: 'single',
          options: {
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
          },
          onClientCreated: (client) => {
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
          },
        };
      },
    }),
  ],
  exports: [IORedisModule],
})
export class RedisModule {}
