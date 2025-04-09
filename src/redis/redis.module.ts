import { RedisModule as IORedisModule } from '@nestjs-modules/ioredis';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    IORedisModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const password = configService.get<string>('REDIS_PASSWORD');
        return {
          type: 'single',
          options: {
            host: configService.get<string>('REDIS_HOST', 'localhost'),
            port: configService.get<number>('REDIS_PORT', 6379),
            password: password && password !== 'null' ? password : undefined,
            db: configService.get<number>('REDIS_DB', 0),
            retryStrategy: (times: number) => {
              if (times > 10) {
                return null;
              }
              return 2000;
            },
            reconnectOnError: (err: Error) => {
              console.error('Redis connection error:', err.message);
              return true;
            },
          },
        };
      },
    }),
  ],
  exports: [IORedisModule],
})
export class RedisModule {}
