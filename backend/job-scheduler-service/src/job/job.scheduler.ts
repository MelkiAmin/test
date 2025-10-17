import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { JobService } from './job.service';
import { PulsarService } from '../pulsar/pulsar.service';

@Injectable()
export class JobScheduler {
  private readonly logger = new Logger(JobScheduler.name);

  constructor(
    private jobService: JobService,
    private pulsar: PulsarService,
  ) {
    this.subscribeToJobEvents();
  }

  @Cron(CronExpression.EVERY_10_SECONDS)
  async handleJobScheduling() {
    try {
      const pendingJobs = await this.jobService.getJobsToSchedule();
      
      for (const job of pendingJobs.slice(0, 5)) { // Process max 5 jobs at a time
        await this.jobService.scheduleJob(job.id);
        this.logger.log(`Scheduled job ${job.id}: ${job.title}`);
      }
    } catch (error) {
      this.logger.error('Error scheduling jobs:', error);
    }
  }

  private async subscribeToJobEvents() {
    try {
      // Subscribe to job result events
      const resultConsumer = await this.pulsar.createConsumer('job.result', 'scheduler-service');
      this.listenForJobResults(resultConsumer);

      // Subscribe to job error events
      const errorConsumer = await this.pulsar.createConsumer('job.error', 'scheduler-service');
      this.listenForJobErrors(errorConsumer);
    } catch (error) {
      this.logger.error('Error subscribing to job events:', error);
    }
  }

  private async listenForJobResults(consumer: any) {
    // Mock implementation - in real app, this would listen to actual Pulsar messages
    setInterval(async () => {
      try {
        const message = await consumer.receive();
        if (message) {
          const data = JSON.parse(message.data.toString());
          await this.jobService.completeJob(data.jobId);
          this.logger.log(`Job ${data.jobId} completed successfully`);
        }
      } catch (error) {
        this.logger.error('Error processing job result:', error);
      }
    }, 5000);
  }

  private async listenForJobErrors(consumer: any) {
    // Mock implementation - in real app, this would listen to actual Pulsar messages
    setInterval(async () => {
      try {
        const message = await consumer.receive();
        if (message) {
          const data = JSON.parse(message.data.toString());
          await this.jobService.failJob(data.jobId, data.error);
          this.logger.log(`Job ${data.jobId} failed: ${data.error}`);
        }
      } catch (error) {
        this.logger.error('Error processing job error:', error);
      }
    }, 5000);
  }
}