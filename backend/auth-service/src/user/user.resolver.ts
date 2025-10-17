import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { UserDto } from './dto/user.dto';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { UsersResponse } from './dto/users-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Resolver(() => UserDto)
export class UserResolver {
  constructor(private userService: UserService) {}

  @Query(() => UsersResponse)
  @UseGuards(JwtAuthGuard)
  async users(): Promise<UsersResponse> {
    const users = await this.userService.findAll();
    return {
      users,
      total: users.length,
    };
  }

  @Query(() => UserDto)
  @UseGuards(JwtAuthGuard)
  async user(@Args('id') id: string): Promise<UserDto> {
    return this.userService.findById(id);
  }

  @Query(() => UserDto)
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: any): Promise<UserDto> {
    return this.userService.findById(user.id);
  }

  @Mutation(() => UserDto)
  @UseGuards(JwtAuthGuard)
  async updateUser(
    @Args('id') id: string,
    @Args('input') input: UpdateUserInput,
  ): Promise<UserDto> {
    return this.userService.update(id, input);
  }

  @Mutation(() => String)
  @UseGuards(JwtAuthGuard)
  async deleteUser(@Args('id') id: string): Promise<string> {
    await this.userService.delete(id);
    return 'User deleted successfully';
  }
}