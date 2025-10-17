import { Module } from '@nestjs/common';
import { WorkerService } from './worker.service';
import { JobExecutor } from './job-executor.service';

@Module({
  providers: [WorkerService, JobExecutor],
})
export class WorkerModule {}