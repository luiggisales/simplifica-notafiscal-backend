import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePlanoDto } from './dto/create-plano.dto';

@Injectable()
export class PlanosService {
  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async create(createPlanoDto: CreatePlanoDto) {
    return await this.prisma.$transaction(async (tx) => {
      const plano = await tx.planos.create({
        data: { ...createPlanoDto },
      });
      return {
        status: HttpStatus.CREATED,
        message: 'Plano criado com sucesso!',
        data: plano,
      };
    });
  }

  async findAll() {
    return await this.prisma.planos.findMany();
  }

  async findOne(id: number) {
    const plano = await this.prisma.planos.findUnique({
      where: { id },
    });

    if (!plano) {
      throw new NotFoundException('Plano nao encontrado');
    }

    return plano;
  }
}
