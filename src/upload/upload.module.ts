import { Module } from '@nestjs/common';
import { AwsModule } from '../config/aws.module';
import { UploadService } from './upload.service';

@Module({
  imports: [AwsModule],
  providers: [UploadService],
  exports: [UploadService],
})
export class UploadModule {}
