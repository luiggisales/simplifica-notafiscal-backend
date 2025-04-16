import { PartialType } from '@nestjs/mapped-types';
import { CreateTomadorDto } from './create-tomador.dto';

export class UpdateTomadorDto extends PartialType(CreateTomadorDto) {}
