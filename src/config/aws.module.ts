// src/config/aws.module.ts
import { S3Client } from '@aws-sdk/client-s3';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: S3Client,
      useFactory: (configService: ConfigService) => {
        return new S3Client({
          region: configService.get<string>('AWS_S3_REGION') as string,
          credentials: {
            accessKeyId: configService.get<string>(
              'AWS_S3_ACCESS_KEY_ID',
            ) as string,
            secretAccessKey: configService.get<string>(
              'AWS_S3_SECRET_ACCESS_KEY',
            ) as string,
          },
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: [S3Client],
})
export class AwsModule {}
