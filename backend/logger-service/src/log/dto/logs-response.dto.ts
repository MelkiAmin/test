import { ObjectType, Field } from '@nestjs/graphql';
import { LogDto } from './log.dto';

@ObjectType()
export class LogsResponse {
  @Field(() => [LogDto])
  logs: LogDto[];

  @Field()
  total: number;
}