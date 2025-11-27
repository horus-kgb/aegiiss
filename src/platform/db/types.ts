/**
 * Database Types
 * 
 * TypeScript types for platform data models.
 */

export type {
  PlatformJob,
  PlatformFinding,
  PlatformEvent,
  PlatformActivity,
} from './schemas';

/**
 * Database Adapter Interface
 */
export interface DatabaseAdapter<T> {
  findById(id: string): Promise<T | null>;
  findAll(filters?: Record<string, unknown>): Promise<T[]>;
  create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T>;
  delete(id: string): Promise<boolean>;
}

/**
 * Query Options
 */
export interface QueryOptions {
  limit?: number;
  offset?: number;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
  filters?: Record<string, unknown>;
}

/**
 * Query Result
 */
export interface QueryResult<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

