import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Municipio, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMunicipioDto } from './dto/create-municipio.dto';

@Injectable()
export class MunicipioService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createMunicipioDto: CreateMunicipioDto): Promise<Municipio> {
    // Verifica se já existe um município com o mesmo codigoIbge
    const existingMunicipio = await this.prisma.municipio.findUnique({
      where: { codigoIbge: createMunicipioDto.codigoIbge },
    });

    if (existingMunicipio) {
      throw new BadRequestException(
        `Já existe um município com o código IBGE ${createMunicipioDto.codigoIbge}`,
      );
    }

    try {
      const municipio = await this.prisma.municipio.create({
        data: {
          ...createMunicipioDto,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
      return municipio;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (
          error.code === 'P2002' &&
          error.meta &&
          (error.meta.target as string[]).includes('codigoIbge')
        ) {
          throw new BadRequestException(
            `Já existe um município com o código IBGE ${createMunicipioDto.codigoIbge}`,
          );
        }
      }
      throw error;
    }
  }

  async findById(id: number): Promise<Municipio> {
    const municipio = await this.prisma.municipio.findUnique({
      where: { id },
    });

    if (!municipio) {
      throw new NotFoundException(`Município com ID ${id} não encontrado`);
    }

    return municipio;
  }

  async findByCodigoIbge(codigoIbge: string): Promise<Municipio> {
    const municipio = await this.prisma.municipio.findUnique({
      where: { codigoIbge },
    });

    if (!municipio) {
      throw new BadRequestException(
        'Ainda não temos suporte para esse município. Em breve, esse município entrará em nosso sistema.',
      );
    }

    return municipio;
  }

  async findAll(): Promise<Municipio[]> {
    const municipios = await this.prisma.municipio.findMany();
    return municipios;
  }
}
