import { ObjectType, Field } from '@nestjs/graphql';
import { JobDto } from './job.dto';

@ObjectType()
export class JobsResponse {
  @Field(() => [JobDto])
  jobs: JobDto[];

  @Field()
  total: number;
}