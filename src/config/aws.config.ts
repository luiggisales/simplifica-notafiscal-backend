import { S3Client } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';

const configService = new ConfigService();

export const s3Client = new S3Client({
  region: configService.get<string>('AWS_S3_REGION') as string,
  credentials: {
    accessKeyId: configService.get<string>('AWS_S3_ACCESS_KEY_ID') as string,
    secretAccessKey: configService.get<string>(
      'AWS_S3_SECRET_ACCESS_KEY',
    ) as string,
  },
});
