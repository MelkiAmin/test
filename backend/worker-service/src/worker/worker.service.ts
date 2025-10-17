import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PulsarService } from '../pulsar/pulsar.service';
import { JobExecutor } from './job-executor.service';

@Injectable()
export class WorkerService implements OnModuleInit {
  private readonly logger = new Logger(WorkerService.name);

  constructor(
    private pulsar: PulsarService,
    private jobExecutor: JobExecutor,
  ) {}

  async onModuleInit() {
    await this.subscribeToJobs();
  }

  private async subscribeToJobs() {
    try {
      const consumer = await this.pulsar.createConsumer('job.scheduled', 'worker-service');
      this.processJobs(consumer);
    } catch (error) {
      this.logger.error('Error subscribing to jobs:', error);
    }
  }

  private async processJobs(consumer: any) {
    // Mock implementation - in real app, this would listen to actual Pulsar messages
    setInterval(async () => {
      try {
        const message = await consumer.receive();
        if (message) {
          const jobData = JSON.parse(message.data.toString());
          await this.executeJob(jobData);
        }
      } catch (error) {
        this.logger.error('Error processing job:', error);
      }
    }, 2000);
  }

  private async executeJob(jobData: any) {
    const { jobId, title, description } = jobData;
    
    try {
      this.logger.log(`Starting job execution: ${jobId} - ${title}`);
      
      // Set timeout for job execution (5 minutes)
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Job execution timeout')), 5 * 60 * 1000);
      });

      const executionPromise = this.jobExecutor.executeJob(jobId, title, description);
      
      await Promise.race([executionPromise, timeoutPromise]);
      
      // Publish success result
      await this.pulsar.publishMessage('job.result', {
        jobId,
        status: 'COMPLETED',
        timestamp: new Date(),
      });

      this.logger.log(`Job completed successfully: ${jobId}`);
    } catch (error) {
      this.logger.error(`Job failed: ${jobId}`, error);
      
      // Publish error result
      await this.pulsar.publishMessage('job.error', {
        jobId,
        error: error.message,
        timestamp: new Date(),
      });
    }
  }
}