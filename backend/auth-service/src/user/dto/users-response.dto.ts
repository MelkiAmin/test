import { ObjectType, Field } from '@nestjs/graphql';
import { UserDto } from './user.dto';

@ObjectType()
export class UsersResponse {
  @Field(() => [UserDto])
  users: UserDto[];

  @Field()
  total: number;
}