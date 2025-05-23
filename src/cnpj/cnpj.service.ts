/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  BadGatewayException,
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import axios, { AxiosRequestConfig } from 'axios';
import { Redis } from 'ioredis';
import { CNPJ } from './interfaces/cnpj.interface';

@Injectable()
export class CnpjService {
  private readonly logger = new Logger(CnpjService.name);
  private readonly api = 'https://www.receitaws.com.br/v1/cnpj/';
  private readonly redisKeyPrefix = 'cnpj:rate_limit:';
  private readonly cacheKeyPrefix = 'cnpj:cache:'; // Prefixo para chaves de cache
  private readonly axiosConfig: AxiosRequestConfig = {
    timeout: 10000,
    maxRedirects: 0,
  };
  private readonly cacheTTL = 3600; // TTL de 1 hora em segundos

  constructor(@Inject('REDIS_CLIENT') private readonly redis: Redis) {
    this.logger.log(`Redis client initialized, status: ${this.redis.status}`);
  }

  async findByCnpj(cnpj: string): Promise<CNPJ> {
    if (!(cnpj.length === 14)) {
      throw new BadGatewayException(
        'CNPJ inválido, verifique se ele possui 14 dígitos',
      );
    }

    const now = Date.now();
    const redisKey = `${this.redisKeyPrefix}${cnpj}`;
    const cacheKey = `${this.cacheKeyPrefix}${cnpj}`;
    const oneMinuteAgo = now - 60_000;

    try {
      // Verifica o cache primeiro
      const cachedData = await this.redis.get(cacheKey);
      if (cachedData) {
        this.logger.debug(`Cache hit for CNPJ ${cnpj}`);
        return JSON.parse(cachedData);
      }

      // Verifica o rate limit no Redis
      const recentCalls = await this.redis.zrangebyscore(
        redisKey,
        oneMinuteAgo,
        now,
      );
      this.logger.debug(`Recent calls for CNPJ ${cnpj}: ${recentCalls.length}`);
      if (recentCalls.length >= 3) {
        throw new BadRequestException(
          'Limite de 3 consultas por minuto atingido para este CNPJ',
        );
      }

      // Adiciona o timestamp ao Redis com pipeline
      await this.redis
        .multi()
        .zadd(redisKey, now, now.toString())
        .expire(redisKey, 60)
        .exec();

      // Faz a requisição à API
      const response = await axios.get<CNPJ>(
        `${this.api}${cnpj}`,
        this.axiosConfig,
      );
      const data = response.data;

      // Salva no cache
      await this.redis.setex(cacheKey, this.cacheTTL, JSON.stringify(data));
      this.logger.debug(
        `Cache saved for CNPJ ${cnpj} with TTL ${this.cacheTTL} seconds`,
      );

      return data;
    } catch (error) {
      this.handleError(error, cnpj);
    }
  }

  private handleError(error: unknown, cnpj: string): never {
    if (
      error instanceof Error &&
      'code' in error &&
      error.code === 'NR_CLOSED'
    ) {
      this.logger.error(
        `Redis connection closed for CNPJ ${cnpj}: ${error.message}`,
      );
      throw new BadGatewayException('Erro de conexão com o Redis');
    }
    if (axios.isAxiosError(error)) {
      this.logger.error(
        `API error for CNPJ ${cnpj}: ${error.message}`,
        error.stack,
      );
      if (error.response?.status === 429) {
        throw new BadRequestException(
          'Limite de requisições atingido na API externa',
        );
      }
      throw new BadGatewayException('Erro ao buscar CNPJ na API externa');
    }
    this.logger.error(
      `Unexpected error for CNPJ ${cnpj}: ${error as Error}`,
      (error as Error).stack,
    );
    throw new BadGatewayException('Erro inesperado ao processar a requisição');
  }
}
