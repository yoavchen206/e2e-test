import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PdfProcessor } from './pdf.processor';
import { PDF_QUEUE } from '../exports/exports.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: PDF_QUEUE,
    }),
  ],
  providers: [PdfProcessor],
})
export class WorkersModule {}
