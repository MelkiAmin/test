import { InputType, Field } from '@nestjs/graphql';
import { IsOptional, IsDateString } from 'class-validator';
import { LogLevel } from '@prisma/client';

@InputType()
export class LogFilterInput {
  @Field({ nullable: true })
  @IsOptional()
  jobId?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  level?: LogLevel;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  startDate?: Date;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  endDate?: Date;

  @Field({ nullable: true })
  @IsOptional()
  limit?: number;

  @Field({ nullable: true })
  @IsOptional()
  offset?: number;
}