import { ObjectType, Field } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

@ObjectType()
export class LogStatsDto {
  @Field()
  total: number;

  @Field(() => GraphQLJSON)
  byLevel: Record<string, number>;

  @Field()
  last24Hours: number;
}