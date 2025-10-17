import { InputType, Field, Int } from '@nestjs/graphql';
import { IsOptional, Min, Max } from 'class-validator';
import { JobStatus } from '@prisma/client';

@InputType()
export class UpdateJobInput {
  @Field({ nullable: true })
  @IsOptional()
  title?: string;

  @Field({ nullable: true })
  @IsOptional()
  description?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  status?: JobStatus;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @Min(1)
  @Max(10)
  priority?: number;
}