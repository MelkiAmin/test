import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PulsarService } from '../pulsar/pulsar.service';
import { LogService } from './log.service';
import { LogLevel } from '@prisma/client';

@Injectable()
export class LogListener implements OnModuleInit {
  private readonly logger = new Logger(LogListener.name);

  constructor(
    private pulsar: PulsarService,
    private logService: LogService,
  ) {}

  async onModuleInit() {
    await this.subscribeToLogEvents();
  }

  private async subscribeToLogEvents() {
    try {
      const consumer = await this.pulsar.createConsumer('log.create', 'logger-service');
      this.processLogEvents(consumer);
    } catch (error) {
      this.logger.error('Error subscribing to log events:', error);
    }
  }

  private async processLogEvents(consumer: any) {
    // Mock implementation - in real app, this would listen to actual Pulsar messages
    setInterval(async () => {
      try {
        const message = await consumer.receive();
        if (message) {
          const logData = JSON.parse(message.data.toString());
          await this.handleLogEvent(logData);
        }
      } catch (error) {
        this.logger.error('Error processing log event:', error);
      }
    }, 1000);
  }

  private async handleLogEvent(logData: any) {
    try {
      const { jobId, message, level, timestamp } = logData;
      
      await this.logService.create(
        jobId,
        message,
        level as LogLevel
      );

      this.logger.log(`Processed log event for job ${jobId}: ${message}`);
    } catch (error) {
      this.logger.error('Error handling log event:', error);
    }
  }
}