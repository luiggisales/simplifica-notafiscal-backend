import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { CreateTomadorDto } from './dto/create-tomador.dto';
import { GetMyTomadoresQueryDto } from './dto/get-tomador.dto';
import { TomadorService } from './tomador.service';

@Controller('tomador')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TomadorController {
  constructor(private readonly tomadorService: TomadorService) {}

  @Post()
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTomadorDto: CreateTomadorDto, @Req() req) {
    const userRole = req.user.role;
    let contribuinteId: number;

    // Se o usuário for CONTRIBUINTE, usa o contribuinteId do req.user
    if (userRole === Role.CONTRIBUINTE) {
      contribuinteId = req.user.contribuinteId;
      if (!contribuinteId) {
        throw new BadRequestException(
          'Usuário contribuinte não está associado a um contribuinte.',
        );
      }
      // Garante que o contribuinteId do body, se enviado, seja ignorado
      createTomadorDto.contribuinteId = contribuinteId;
    } else if (userRole === Role.ADMIN || userRole === Role.GESTOR) {
      // Se o usuário for ADMIN ou GESTOR, o contribuinteId deve vir do body
      if (!createTomadorDto.contribuinteId) {
        throw new BadRequestException(
          'O campo contribuinteId é obrigatório para usuários ADMIN ou GESTOR.',
        );
      }
      contribuinteId = createTomadorDto.contribuinteId;
    } else {
      throw new BadRequestException('Role do usuário inválida.');
    }

    return await this.tomadorService.create(createTomadorDto, contribuinteId);
  }

  @Get(':contribuinteId')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
    @Query() query: GetMyTomadoresQueryDto,
    @Req() req,
  ) {
    const userRole = req.user.role;

    // Se for contribuinte, garantir que só acesse seus próprios tomadores
    if (userRole === Role.CONTRIBUINTE) {
      if (req.user.contribuinteId !== contribuinteId) {
        throw new BadRequestException(
          'Usuário contribuinte não tem permissão para acessar dados de outro contribuinte.',
        );
      }
    }

    return await this.tomadorService.findAllByContribuinte(
      contribuinteId,
      query,
    );
  }
}
