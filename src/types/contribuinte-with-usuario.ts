import { Contribuinte, Usuario } from '@prisma/client';

// Interface para representar o Usuario com o contribuinte relacionado
export interface ContribuinteWithUsuario extends Contribuinte {
  Usuario: Usuario | null;
}
