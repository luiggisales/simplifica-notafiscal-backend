import { PartialType } from '@nestjs/mapped-types';
import { Role } from '@prisma/client';
import { CreateUsuarioDto } from './create-usuario.dto';

export class UpdateUsuarioDto extends PartialType(CreateUsuarioDto) {
  role?: Role; // Somente o admin poderá mudar a role do usuário
}
