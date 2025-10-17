// Shared types for the Job Engine project

export enum Role {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export enum JobStatus {
  PENDING = 'PENDING',
  SCHEDULED = 'SCHEDULED',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

export enum LogLevel {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG'
}

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export interface Job {
  id: string;
  title: string;
  description?: string;
  status: JobStatus;
  priority: number;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

export interface Log {
  id: string;
  message: string;
  level: LogLevel;
  jobId: string;
  createdAt: Date;
}

export interface AuthPayload {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface JobEvent {
  jobId: string;
  status: JobStatus;
  message?: string;
  timestamp: Date;
}

export interface LogEvent {
  jobId: string;
  message: string;
  level: LogLevel;
  timestamp: Date;
}