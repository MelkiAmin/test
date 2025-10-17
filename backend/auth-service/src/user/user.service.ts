import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { PulsarService } from '../pulsar/pulsar.service';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';

@Injectable()
export class UserService {
  constructor(
    private prisma: PrismaService,
    private pulsar: PulsarService,
  ) {}

  async create(data: CreateUserInput) {
    const user = await this.prisma.user.create({
      data,
    });

    await this.pulsar.publishMessage('user.created', {
      userId: user.id,
      email: user.email,
      timestamp: new Date(),
    });

    return user;
  }

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async update(id: string, data: UpdateUserInput) {
    const user = await this.prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await this.pulsar.publishMessage('user.updated', {
      userId: user.id,
      timestamp: new Date(),
    });

    return user;
  }

  async delete(id: string) {
    await this.prisma.user.delete({
      where: { id },
    });

    await this.pulsar.publishMessage('user.deleted', {
      userId: id,
      timestamp: new Date(),
    });

    return { message: 'User deleted successfully' };
  }

  async createRefreshToken(userId: string, token: string) {
    // Store refresh token (in a real app, you'd store this in a separate table)
    console.log(`Refresh token created for user ${userId}`);
  }

  async verifyRefreshToken(userId: string, token: string): Promise<boolean> {
    // Verify refresh token (in a real app, you'd check against stored tokens)
    return true;
  }

  async revokeRefreshToken(userId: string, token: string) {
    // Revoke refresh token (in a real app, you'd remove from storage)
    console.log(`Refresh token revoked for user ${userId}`);
  }
}