import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { LogService } from './log.service';
import { LogDto } from './dto/log.dto';
import { LogsResponse } from './dto/logs-response.dto';
import { LogFilterInput } from './dto/log-filter.input';
import { LogStatsDto } from './dto/log-stats.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Resolver(() => LogDto)
export class LogResolver {
  constructor(private logService: LogService) {}

  @Query(() => LogsResponse)
  @UseGuards(JwtAuthGuard)
  async logs(@Args('filter', { nullable: true }) filter?: LogFilterInput): Promise<LogsResponse> {
    const logs = await this.logService.findAll(filter);
    return {
      logs,
      total: logs.length,
    };
  }

  @Query(() => LogDto)
  @UseGuards(JwtAuthGuard)
  async log(@Args('id') id: string): Promise<LogDto> {
    return this.logService.findById(id);
  }

  @Query(() => [LogDto])
  @UseGuards(JwtAuthGuard)
  async jobLogs(@Args('jobId') jobId: string): Promise<LogDto[]> {
    return this.logService.findByJobId(jobId);
  }

  @Query(() => LogStatsDto)
  @UseGuards(JwtAuthGuard)
  async logStats(): Promise<LogStatsDto> {
    return this.logService.getLogStats();
  }

  @Mutation(() => String)
  @UseGuards(JwtAuthGuard)
  async deleteLog(@Args('id') id: string): Promise<string> {
    await this.logService.delete(id);
    return 'Log deleted successfully';
  }

  @Mutation(() => String)
  @UseGuards(JwtAuthGuard)
  async deleteOldLogs(@Args('daysOld', { defaultValue: 30 }) daysOld: number): Promise<string> {
    const result = await this.logService.deleteOldLogs(daysOld);
    return result.message;
  }
}