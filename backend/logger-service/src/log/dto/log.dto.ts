import { ObjectType, Field, ID } from '@nestjs/graphql';
import { LogLevel } from '@prisma/client';

@ObjectType()
export class JobDto {
  @Field(() => ID)
  id: string;

  @Field()
  title: string;

  @Field()
  status: string;
}

@ObjectType()
export class LogDto {
  @Field(() => ID)
  id: string;

  @Field()
  message: string;

  @Field(() => String)
  level: LogLevel;

  @Field(() => JobDto)
  job: JobDto;

  @Field()
  createdAt: Date;
}