import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { s3Client } from '../config/aws.config';

@Injectable()
export class UploadService {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;

  constructor(private readonly configService: ConfigService) {
    this.s3Client = s3Client;
    this.bucketName = this.configService.get<string>('AWS_S3_BUCKET')!;
  }

  // Faz o upload da logo para o S3
  async uploadLogo(
    file: Express.Multer.File,
    contribuinteId: number,
  ): Promise<string> {
    // Validar o formato do arquivo
    const allowedFormats = [
      'image/png',
      'image/jpeg',
      'image/svg+xml',
      'image/webp',
    ];
    if (!allowedFormats.includes(file.mimetype)) {
      throw new BadRequestException(
        'Formato de arquivo inválido. Use PNG, JPG ou SVG.',
      );
    }

    // Validar o tamanho do arquivo (máximo 1MB)
    const maxSizeInBytes = 1 * 1024 * 1024; // 1MB
    if (file.size > maxSizeInBytes) {
      throw new BadRequestException('O arquivo excede o limite de 1MB.');
    }

    // Gerar um nome único para o arquivo
    const fileExtension = file.mimetype.split('/')[1];
    const fileName = `logos/contribuinte-${contribuinteId}-${Date.now()}.${fileExtension}`;

    // Configurar os parâmetros para o upload
    const params = {
      Bucket: this.bucketName,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype,
    };

    try {
      await this.s3Client.send(new PutObjectCommand(params));
      return fileName; // Retorna o nome do arquivo (key) para salvar no banco
    } catch (error) {
      // Tratamento de erros mais específico
      if (error.name === 'NoSuchBucket') {
        throw new BadRequestException(
          'O bucket S3 não foi encontrado. Verifique a configuração.',
        );
      } else if (error.name === 'AccessDenied') {
        throw new BadRequestException(
          'Permissões insuficientes para fazer upload no S3.',
        );
      }
      throw new BadRequestException(
        `Erro ao fazer upload do arquivo para o S3: ${error.message}`,
      );
    }
  }

  // Gera uma URL pré-assinada para visualização da logo
  async getSignedUrl(fileName: string): Promise<string> {
    if (!fileName) {
      throw new BadRequestException('Nome do arquivo não fornecido.');
    }

    const params = {
      Bucket: this.bucketName,
      Key: fileName,
    };

    try {
      // Verificar se o arquivo existe no S3 antes de gerar a URL
      await this.s3Client.send(new HeadObjectCommand(params));

      const command = new GetObjectCommand(params);
      // Gera uma URL pré-assinada válida por 1 hora (3600 segundos)
      const signedUrl = await getSignedUrl(this.s3Client, command, {
        expiresIn: 3600,
      });
      return signedUrl;
    } catch (error) {
      // Tratamento de erros mais específico
      if (error.name === 'NotFound') {
        throw new BadRequestException('O arquivo não foi encontrado no S3.');
      } else if (error.name === 'NoSuchBucket') {
        throw new BadRequestException(
          'O bucket S3 não foi encontrado. Verifique a configuração.',
        );
      } else if (error.name === 'AccessDenied') {
        throw new BadRequestException(
          'Permissões insuficientes para acessar o arquivo no S3.',
        );
      }
      throw new BadRequestException(
        `Erro ao gerar URL pré-assinada: ${error.message}`,
      );
    }
  }

  // Deleta um arquivo do S3
  async deleteFile(fileName: string): Promise<void> {
    if (!fileName) return;

    const params = {
      Bucket: this.bucketName,
      Key: fileName,
    };

    try {
      await this.s3Client.send(new DeleteObjectCommand(params));
    } catch (error) {
      // Tratamento de erros mais específico
      if (error.name === 'NoSuchBucket') {
        throw new BadRequestException(
          'O bucket S3 não foi encontrado. Verifique a configuração.',
        );
      } else if (error.name === 'AccessDenied') {
        throw new BadRequestException(
          'Permissões insuficientes para deletar o arquivo no S3.',
        );
      }
      throw new BadRequestException(
        `Erro ao deletar o arquivo do S3: ${error.message}`,
      );
    }
  }
}
