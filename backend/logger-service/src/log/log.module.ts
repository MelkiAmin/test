import { Module } from '@nestjs/common';
import { LogService } from './log.service';
import { LogResolver } from './log.resolver';
import { LogListener } from './log.listener';

@Module({
  providers: [LogService, LogResolver, LogListener],
  exports: [LogService],
})
export class LogModule {}