import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/database.service';
import { LogLevel } from '@prisma/client';
import { LogFilterInput } from './dto/log-filter.input';

@Injectable()
export class LogService {
  constructor(private prisma: PrismaService) {}

  async create(jobId: string, message: string, level: LogLevel) {
    const log = await this.prisma.log.create({
      data: {
        jobId,
        message,
        level,
      },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
    });

    console.log(`Log created: [${level}] ${message} (Job: ${jobId})`);
    return log;
  }

  async findAll(filter?: LogFilterInput) {
    const where: any = {};
    
    if (filter?.jobId) {
      where.jobId = filter.jobId;
    }
    
    if (filter?.level) {
      where.level = filter.level;
    }
    
    if (filter?.startDate && filter?.endDate) {
      where.createdAt = {
        gte: filter.startDate,
        lte: filter.endDate,
      };
    }

    return this.prisma.log.findMany({
      where,
      include: {
        job: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: filter?.limit || 100,
      skip: filter?.offset || 0,
    });
  }

  async findById(id: string) {
    const log = await this.prisma.log.findUnique({
      where: { id },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
    });

    if (!log) {
      throw new NotFoundException(`Log with ID ${id} not found`);
    }

    return log;
  }

  async findByJobId(jobId: string) {
    return this.prisma.log.findMany({
      where: { jobId },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async delete(id: string) {
    await this.prisma.log.delete({
      where: { id },
    });

    return { message: 'Log deleted successfully' };
  }

  async deleteOldLogs(daysOld: number = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await this.prisma.log.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    console.log(`Deleted ${result.count} old logs`);
    return { message: `Deleted ${result.count} old logs` };
  }

  async getLogStats() {
    const [total, byLevel, recent] = await Promise.all([
      this.prisma.log.count(),
      this.prisma.log.groupBy({
        by: ['level'],
        _count: {
          level: true,
        },
      }),
      this.prisma.log.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
          },
        },
      }),
    ]);

    return {
      total,
      byLevel: byLevel.reduce((acc, item) => {
        acc[item.level] = item._count.level;
        return acc;
      }, {} as Record<string, number>),
      last24Hours: recent,
    };
  }
}