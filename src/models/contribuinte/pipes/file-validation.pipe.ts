import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { extname } from 'path'; // Para verificar a extensão do arquivo

@Injectable()
export class FileValidationPipe implements PipeTransform {
  transform(data: Express.Multer.File) {
    // Permitir não enviar nenhuma logo
    if (!data) {
      return undefined;
    }

    const allowedExtensions = ['.png', '.jpg', '.jpeg', '.webp'];
    const maxSizeInBytes = 1 * 1024 * 1024; // 1 MB

    // Verifica a extensão do arquivo
    if (!allowedExtensions.includes(extname(data.originalname))) {
      throw new BadRequestException(
        'Formato de imagem não permitido. Apenas PNG, JPG, JPEG ou WEBP.',
      );
    }

    // Verifica o tamanho do arquivo (permitir apenas até 1MB)
    if (data.size > maxSizeInBytes) {
      throw new BadRequestException(
        'Imagem excede o tamanho máximo permitido que é 1MB.',
      );
    }

    // Retorna os dados válidos
    return data;
  }
}
