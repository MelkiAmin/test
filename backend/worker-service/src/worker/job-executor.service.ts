import { Injectable, Logger } from '@nestjs/common';
import { PulsarService } from '../pulsar/pulsar.service';

@Injectable()
export class JobExecutor {
  private readonly logger = new Logger(JobExecutor.name);

  constructor(private pulsar: PulsarService) {}

  async executeJob(jobId: string, title: string, description?: string): Promise<void> {
    // Log job start
    await this.pulsar.publishMessage('log.create', {
      jobId,
      message: `Starting job execution: ${title}`,
      level: 'INFO',
      timestamp: new Date(),
    });

    try {
      // Determine job type and execute accordingly
      const jobType = this.determineJobType(title, description);
      
      switch (jobType) {
        case 'data-processing':
          await this.executeDataProcessing(jobId);
          break;
        case 'email-send':
          await this.executeEmailSend(jobId);
          break;
        case 'file-upload':
          await this.executeFileUpload(jobId);
          break;
        default:
          await this.executeGenericJob(jobId);
      }

      // Log job success
      await this.pulsar.publishMessage('log.create', {
        jobId,
        message: `Job completed successfully: ${title}`,
        level: 'INFO',
        timestamp: new Date(),
      });

    } catch (error) {
      // Log job failure
      await this.pulsar.publishMessage('log.create', {
        jobId,
        message: `Job failed: ${error.message}`,
        level: 'ERROR',
        timestamp: new Date(),
      });
      throw error;
    }
  }

  private determineJobType(title: string, description?: string): string {
    const content = `${title} ${description || ''}`.toLowerCase();
    
    if (content.includes('data') || content.includes('process')) {
      return 'data-processing';
    }
    if (content.includes('email') || content.includes('send')) {
      return 'email-send';
    }
    if (content.includes('file') || content.includes('upload')) {
      return 'file-upload';
    }
    
    return 'generic';
  }

  private async executeDataProcessing(jobId: string): Promise<void> {
    this.logger.log(`Executing data processing job: ${jobId}`);
    
    // Simulate data processing work
    for (let i = 0; i < 5; i++) {
      await this.sleep(1000);
      await this.pulsar.publishMessage('log.create', {
        jobId,
        message: `Processing batch ${i + 1}/5`,
        level: 'INFO',
        timestamp: new Date(),
      });
    }
  }

  private async executeEmailSend(jobId: string): Promise<void> {
    this.logger.log(`Executing email send job: ${jobId}`);
    
    // Simulate email sending
    await this.sleep(2000);
    await this.pulsar.publishMessage('log.create', {
      jobId,
      message: 'Email sent successfully',
      level: 'INFO',
      timestamp: new Date(),
    });
  }

  private async executeFileUpload(jobId: string): Promise<void> {
    this.logger.log(`Executing file upload job: ${jobId}`);
    
    // Simulate file upload
    for (let i = 0; i < 3; i++) {
      await this.sleep(1500);
      await this.pulsar.publishMessage('log.create', {
        jobId,
        message: `Uploading file chunk ${i + 1}/3`,
        level: 'INFO',
        timestamp: new Date(),
      });
    }
  }

  private async executeGenericJob(jobId: string): Promise<void> {
    this.logger.log(`Executing generic job: ${jobId}`);
    
    // Simulate generic work
    await this.sleep(3000);
    await this.pulsar.publishMessage('log.create', {
      jobId,
      message: 'Generic job processing completed',
      level: 'INFO',
      timestamp: new Date(),
    });
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}