import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { PulsarService } from '../pulsar/pulsar.service';
import { CreateJobInput } from './dto/create-job.input';
import { UpdateJobInput } from './dto/update-job.input';
import { JobStatus } from '@prisma/client';

@Injectable()
export class JobService {
  constructor(
    private prisma: PrismaService,
    private pulsar: PulsarService,
  ) {}

  async create(data: CreateJobInput, userId: string) {
    const job = await this.prisma.job.create({
      data: {
        ...data,
        userId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    await this.pulsar.publishMessage('job.created', {
      jobId: job.id,
      userId: job.userId,
      status: job.status,
      timestamp: new Date(),
    });

    return job;
  }

  async findAll(userId?: string) {
    const where = userId ? { userId } : {};
    return this.prisma.job.findMany({
      where,
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findById(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!job) {
      throw new NotFoundException(`Job with ID ${id} not found`);
    }

    return job;
  }

  async update(id: string, data: UpdateJobInput) {
    const job = await this.prisma.job.update({
      where: { id },
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    await this.pulsar.publishMessage('job.updated', {
      jobId: job.id,
      status: job.status,
      timestamp: new Date(),
    });

    return job;
  }

  async cancel(id: string) {
    const job = await this.update(id, { status: JobStatus.CANCELLED });
    
    await this.pulsar.publishMessage('job.cancelled', {
      jobId: job.id,
      timestamp: new Date(),
    });

    return job;
  }

  async delete(id: string) {
    await this.prisma.job.delete({
      where: { id },
    });

    await this.pulsar.publishMessage('job.deleted', {
      jobId: id,
      timestamp: new Date(),
    });

    return { message: 'Job deleted successfully' };
  }

  async getJobsToSchedule() {
    return this.prisma.job.findMany({
      where: {
        status: JobStatus.PENDING,
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'asc' },
      ],
    });
  }

  async scheduleJob(jobId: string) {
    const job = await this.update(jobId, { 
      status: JobStatus.SCHEDULED,
      startedAt: new Date(),
    });

    await this.pulsar.publishMessage('job.scheduled', {
      jobId: job.id,
      title: job.title,
      description: job.description,
      userId: job.userId,
      timestamp: new Date(),
    });

    return job;
  }

  async completeJob(jobId: string) {
    return this.update(jobId, { 
      status: JobStatus.COMPLETED,
      completedAt: new Date(),
    });
  }

  async failJob(jobId: string, error?: string) {
    const job = await this.update(jobId, { 
      status: JobStatus.FAILED,
      completedAt: new Date(),
    });

    await this.pulsar.publishMessage('log.create', {
      jobId,
      message: error || 'Job failed',
      level: 'ERROR',
      timestamp: new Date(),
    });

    return job;
  }
}