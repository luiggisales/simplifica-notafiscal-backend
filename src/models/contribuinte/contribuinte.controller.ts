import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Role } from '@prisma/client';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { RoleDecorator } from 'src/auth/decorators/role.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.guard';
import { UsuarioWithContribuinte } from 'src/types/usuario-with-contribuinte';
import { UsuarioDecorator } from '../nota-fiscal/decorator/usuario.decorator';
import { ContribuinteService } from './contribuinte.service';
import { CreateContribuinteDto } from './dto/create-contribuinte.dto';
import {
  UpdateContribuinteDto,
  UpdatePerfilDto,
} from './dto/update-contribuinte.dto';
import { FileValidationPipe } from './pipes/file-validation.pipe';
import { ParseJsonPipe } from './pipes/parse-json.pipe';

@Controller('contribuinte')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ContribuinteController {
  constructor(private readonly contribuinteService: ContribuinteService) {}

  @Post('/:usuarioId')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  @UseInterceptors(FileInterceptor('logo'))
  async create(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Body() body: any,
    @Body('cnaesSecundarios', ParseJsonPipe)
    cnaesSecundarios: CreateContribuinteDto['cnaesSecundarios'],
    @UploadedFile(FileValidationPipe) logo: Express.Multer.File,
  ) {
    // Criar o DTO manualmente a partir dos dados do corpo
    const dto: CreateContribuinteDto = {
      ...body,
    };

    const createContribuinteDto = plainToClass(CreateContribuinteDto, {
      ...dto,
      cnaesSecundarios: cnaesSecundarios || [], // Garante que cnaesSecundarios seja um array
    });

    // Validar manualmente o DTO usando class-validator
    const errors = await validate(createContribuinteDto);
    if (errors.length > 0) {
      const errorMessages = errors
        .map((error) => Object.values(error.constraints || {}))
        .flat();
      throw new BadRequestException(errorMessages);
    }

    // Chamar o service para criar o contribuinte com a logo
    return await this.contribuinteService.create(
      usuarioId,
      createContribuinteDto,
      logo,
    );
  }

  @Patch('/:contribuinteId/upload-logo')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  @UseInterceptors(FileInterceptor('logo'))
  async uploadLogoContribuinte(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
    @UploadedFile() logo: Express.Multer.File,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.contribuinteService.uploadLogoContribuinte(
      contribuinteId,
      logo,
      usuario,
    );
  }

  @Delete('/:contribuinteId/remover-logo')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async removerLogoContribuinte(
    @Param('contribuinteId', ParseIntPipe) contribuinteId: number,
    @UsuarioDecorator() usuario: UsuarioWithContribuinte,
  ) {
    return await this.contribuinteService.removerLogoContribuinte(
      contribuinteId,
      usuario,
    );
  }

  @Get()
  @RoleDecorator(Role.ADMIN, Role.GESTOR)
  async findAll(
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('pageSize', ParseIntPipe) pageSize: number = 10,
    @Query('search') search: string = '',
    @Query('uf') uf: string,
    @Query('bairro') bairro: string,
  ) {
    const filters: { [key: string]: any } = {};
    if (uf) filters.uf = uf;
    if (bairro) filters.bairro = bairro;

    return this.contribuinteService.findAll(page, pageSize, search, filters);
  }

  @Get(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR, Role.CONTRIBUINTE)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.contribuinteService.findOne(id);
  }

  @Patch(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateContribuinteDto: UpdateContribuinteDto,
  ) {
    return await this.contribuinteService.update(id, updateContribuinteDto);
  }

  @Patch('atualizar/perfil')
  @RoleDecorator(Role.CONTRIBUINTE) // Apenas CONTRIBUINTE pode usar esta rota
  async updatePerfil(@Req() req, @Body() updatePerfilDto: UpdatePerfilDto) {
    const contribuinteId = req.user.contribuinte?.id;

    console.log(req.user.contribuinte);

    if (!contribuinteId) {
      throw new UnauthorizedException('Contribuinte não encontrado.');
    }

    return await this.contribuinteService.updatePerfil(
      contribuinteId,
      updatePerfilDto,
    );
  }

  @Delete(':id')
  @RoleDecorator(Role.ADMIN, Role.GESTOR) // Apenas ADMIN e GESTOR podem deletar
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.contribuinteService.remove(id);
  }
}
