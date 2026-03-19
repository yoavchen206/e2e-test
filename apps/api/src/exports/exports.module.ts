import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ExportsController } from './exports.controller';
import { ExportsService } from './exports.service';
import { PDF_QUEUE } from './exports.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: PDF_QUEUE,
    }),
  ],
  controllers: [ExportsController],
  providers: [ExportsService],
  exports: [ExportsService],
})
export class ExportsModule {}
