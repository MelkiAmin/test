import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JobService } from './job.service';
import { JobDto } from './dto/job.dto';
import { CreateJobInput } from './dto/create-job.input';
import { UpdateJobInput } from './dto/update-job.input';
import { JobsResponse } from './dto/jobs-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Resolver(() => JobDto)
export class JobResolver {
  constructor(private jobService: JobService) {}

  @Query(() => JobsResponse)
  @UseGuards(JwtAuthGuard)
  async jobs(@CurrentUser() user: any): Promise<JobsResponse> {
    const jobs = await this.jobService.findAll(user.role === 'ADMIN' ? undefined : user.id);
    return {
      jobs,
      total: jobs.length,
    };
  }

  @Query(() => JobDto)
  @UseGuards(JwtAuthGuard)
  async job(@Args('id') id: string): Promise<JobDto> {
    return this.jobService.findById(id);
  }

  @Mutation(() => JobDto)
  @UseGuards(JwtAuthGuard)
  async createJob(
    @Args('input') input: CreateJobInput,
    @CurrentUser() user: any,
  ): Promise<JobDto> {
    return this.jobService.create(input, user.id);
  }

  @Mutation(() => JobDto)
  @UseGuards(JwtAuthGuard)
  async updateJob(
    @Args('id') id: string,
    @Args('input') input: UpdateJobInput,
  ): Promise<JobDto> {
    return this.jobService.update(id, input);
  }

  @Mutation(() => JobDto)
  @UseGuards(JwtAuthGuard)
  async cancelJob(@Args('id') id: string): Promise<JobDto> {
    return this.jobService.cancel(id);
  }

  @Mutation(() => String)
  @UseGuards(JwtAuthGuard)
  async deleteJob(@Args('id') id: string): Promise<string> {
    await this.jobService.delete(id);
    return 'Job deleted successfully';
  }
}