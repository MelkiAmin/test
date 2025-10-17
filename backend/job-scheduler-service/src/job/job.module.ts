import { Module } from '@nestjs/common';
import { JobService } from './job.service';
import { JobResolver } from './job.resolver';
import { JobScheduler } from './job.scheduler';

@Module({
  providers: [JobService, JobResolver, JobScheduler],
  exports: [JobService],
})
export class JobModule {}