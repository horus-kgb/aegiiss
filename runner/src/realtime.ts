/**
 * Real-time update system using Redis pub/sub
 * Enables true real-time streaming of job updates to SSE clients
 */

import { createClient, RedisClientType } from 'redis';
import { getRedisConfig } from './config.js';
import { logger } from './logger.js';

const redisConfig = getRedisConfig();

// Publisher client (used by worker to send updates)
let publisher: RedisClientType | null = null;

// Subscriber clients (one per SSE connection)
const subscribers = new Map<string, RedisClientType>();

/**
 * Get or create Redis publisher client
 */
export async function getPublisher(): Promise<RedisClientType> {
  if (!publisher) {
    publisher = createClient({
      socket: {
        host: redisConfig.host,
        port: redisConfig.port,
      },
      password: redisConfig.password,
    }) as RedisClientType;

    publisher.on('error', (err) => {
      logger.error(`Redis publisher error: ${err}`);
    });

    await publisher.connect();
    logger.info('Redis publisher connected');
  }
  return publisher;
}

/**
 * Get or create Redis subscriber client for a specific job
 * Note: The caller must set up the message handler after getting the subscriber
 */
export async function getSubscriber(jobId: string): Promise<RedisClientType> {
  if (subscribers.has(jobId)) {
    return subscribers.get(jobId)!;
  }

  const subscriber = createClient({
    socket: {
      host: redisConfig.host,
      port: redisConfig.port,
    },
    password: redisConfig.password,
  }) as RedisClientType;

  subscriber.on('error', (err) => {
    logger.error(`Redis subscriber error for job ${jobId}: ${err}`);
  });

  await subscriber.connect();
  
  // Subscribe to the job channel
  // In Redis v5, subscribe returns a promise and messages are handled via 'message' event
  await subscriber.subscribe(`job:${jobId}`);

  subscribers.set(jobId, subscriber);
  return subscriber;
}

/**
 * Remove subscriber for a job (cleanup)
 */
export async function removeSubscriber(jobId: string): Promise<void> {
  const subscriber = subscribers.get(jobId);
  if (subscriber) {
    try {
      await subscriber.unsubscribe(`job:${jobId}`);
      await subscriber.quit();
    } catch (error) {
      logger.warn(`Error removing subscriber for ${jobId}: ${error}`);
    }
    subscribers.delete(jobId);
  }
}

/**
 * Publish job update to Redis channel
 */
export async function publishJobUpdate(
  jobId: string,
  update: {
    status?: string;
    progress?: number;
    log?: string;
    logs?: string[];
    job?: any;
  }
): Promise<void> {
  try {
    const pub = await getPublisher();
    await pub.publish(`job:${jobId}`, JSON.stringify(update));
  } catch (error) {
    logger.warn(`Failed to publish job update for ${jobId}: ${error}`);
  }
}

/**
 * Cleanup all subscribers (for graceful shutdown)
 */
export async function cleanupSubscribers() {
  for (const [jobId, subscriber] of subscribers.entries()) {
    try {
      await subscriber.unsubscribe(`job:${jobId}`);
      await subscriber.quit();
    } catch (error) {
      logger.warn(`Failed to cleanup subscriber for ${jobId}: ${error}`);
    }
  }
  subscribers.clear();

  if (publisher) {
    try {
      await publisher.quit();
    } catch (error) {
      logger.warn(`Failed to cleanup publisher: ${error}`);
    }
    publisher = null;
  }
}


 * Enables true real-time streaming of job updates to SSE clients
 */

import { createClient, RedisClientType } from 'redis';
import { getRedisConfig } from './config.js';
import { logger } from './logger.js';

const redisConfig = getRedisConfig();

// Publisher client (used by worker to send updates)
let publisher: RedisClientType | null = null;

// Subscriber clients (one per SSE connection)
const subscribers = new Map<string, RedisClientType>();

/**
 * Get or create Redis publisher client
 */
export async function getPublisher(): Promise<RedisClientType> {
  if (!publisher) {
    publisher = createClient({
      socket: {
        host: redisConfig.host,
        port: redisConfig.port,
      },
      password: redisConfig.password,
    }) as RedisClientType;

    publisher.on('error', (err) => {
      logger.error(`Redis publisher error: ${err}`);
    });

    await publisher.connect();
    logger.info('Redis publisher connected');
  }
  return publisher;
}

/**
 * Get or create Redis subscriber client for a specific job
 * Note: The caller must set up the message handler after getting the subscriber
 */
export async function getSubscriber(jobId: string): Promise<RedisClientType> {
  if (subscribers.has(jobId)) {
    return subscribers.get(jobId)!;
  }

  const subscriber = createClient({
    socket: {
      host: redisConfig.host,
      port: redisConfig.port,
    },
    password: redisConfig.password,
  }) as RedisClientType;

  subscriber.on('error', (err) => {
    logger.error(`Redis subscriber error for job ${jobId}: ${err}`);
  });

  await subscriber.connect();
  
  // Subscribe to the job channel
  // In Redis v5, subscribe returns a promise and messages are handled via 'message' event
  await subscriber.subscribe(`job:${jobId}`);

  subscribers.set(jobId, subscriber);
  return subscriber;
}

/**
 * Remove subscriber for a job (cleanup)
 */
export async function removeSubscriber(jobId: string): Promise<void> {
  const subscriber = subscribers.get(jobId);
  if (subscriber) {
    try {
      await subscriber.unsubscribe(`job:${jobId}`);
      await subscriber.quit();
    } catch (error) {
      logger.warn(`Error removing subscriber for ${jobId}: ${error}`);
    }
    subscribers.delete(jobId);
  }
}

/**
 * Publish job update to Redis channel
 */
export async function publishJobUpdate(
  jobId: string,
  update: {
    status?: string;
    progress?: number;
    log?: string;
    logs?: string[];
    job?: any;
  }
): Promise<void> {
  try {
    const pub = await getPublisher();
    await pub.publish(`job:${jobId}`, JSON.stringify(update));
  } catch (error) {
    logger.warn(`Failed to publish job update for ${jobId}: ${error}`);
  }
}

/**
 * Cleanup all subscribers (for graceful shutdown)
 */
export async function cleanupSubscribers() {
  for (const [jobId, subscriber] of subscribers.entries()) {
    try {
      await subscriber.unsubscribe(`job:${jobId}`);
      await subscriber.quit();
    } catch (error) {
      logger.warn(`Failed to cleanup subscriber for ${jobId}: ${error}`);
    }
  }
  subscribers.clear();

  if (publisher) {
    try {
      await publisher.quit();
    } catch (error) {
      logger.warn(`Failed to cleanup publisher: ${error}`);
    }
    publisher = null;
  }
}


 * Enables true real-time streaming of job updates to SSE clients
 */

import { createClient, RedisClientType } from 'redis';
import { getRedisConfig } from './config.js';
import { logger } from './logger.js';

const redisConfig = getRedisConfig();

// Publisher client (used by worker to send updates)
let publisher: RedisClientType | null = null;

// Subscriber clients (one per SSE connection)
const subscribers = new Map<string, RedisClientType>();

/**
 * Get or create Redis publisher client
 */
export async function getPublisher(): Promise<RedisClientType> {
  if (!publisher) {
    publisher = createClient({
      socket: {
        host: redisConfig.host,
        port: redisConfig.port,
      },
      password: redisConfig.password,
    }) as RedisClientType;

    publisher.on('error', (err) => {
      logger.error(`Redis publisher error: ${err}`);
    });

    await publisher.connect();
    logger.info('Redis publisher connected');
  }
  return publisher;
}

/**
 * Get or create Redis subscriber client for a specific job
 * Note: The caller must set up the message handler after getting the subscriber
 */
export async function getSubscriber(jobId: string): Promise<RedisClientType> {
  if (subscribers.has(jobId)) {
    return subscribers.get(jobId)!;
  }

  const subscriber = createClient({
    socket: {
      host: redisConfig.host,
      port: redisConfig.port,
    },
    password: redisConfig.password,
  }) as RedisClientType;

  subscriber.on('error', (err) => {
    logger.error(`Redis subscriber error for job ${jobId}: ${err}`);
  });

  await subscriber.connect();
  
  // Subscribe to the job channel
  // In Redis v5, subscribe returns a promise and messages are handled via 'message' event
  await subscriber.subscribe(`job:${jobId}`);

  subscribers.set(jobId, subscriber);
  return subscriber;
}

/**
 * Remove subscriber for a job (cleanup)
 */
export async function removeSubscriber(jobId: string): Promise<void> {
  const subscriber = subscribers.get(jobId);
  if (subscriber) {
    try {
      await subscriber.unsubscribe(`job:${jobId}`);
      await subscriber.quit();
    } catch (error) {
      logger.warn(`Error removing subscriber for ${jobId}: ${error}`);
    }
    subscribers.delete(jobId);
  }
}

/**
 * Publish job update to Redis channel
 */
export async function publishJobUpdate(
  jobId: string,
  update: {
    status?: string;
    progress?: number;
    log?: string;
    logs?: string[];
    job?: any;
  }
): Promise<void> {
  try {
    const pub = await getPublisher();
    await pub.publish(`job:${jobId}`, JSON.stringify(update));
  } catch (error) {
    logger.warn(`Failed to publish job update for ${jobId}: ${error}`);
  }
}

/**
 * Cleanup all subscribers (for graceful shutdown)
 */
export async function cleanupSubscribers() {
  for (const [jobId, subscriber] of subscribers.entries()) {
    try {
      await subscriber.unsubscribe(`job:${jobId}`);
      await subscriber.quit();
    } catch (error) {
      logger.warn(`Failed to cleanup subscriber for ${jobId}: ${error}`);
    }
  }
  subscribers.clear();

  if (publisher) {
    try {
      await publisher.quit();
    } catch (error) {
      logger.warn(`Failed to cleanup publisher: ${error}`);
    }
    publisher = null;
  }
}


 * Enables true real-time streaming of job updates to SSE clients
 */

import { createClient, RedisClientType } from 'redis';
import { getRedisConfig } from './config.js';
import { logger } from './logger.js';

const redisConfig = getRedisConfig();

// Publisher client (used by worker to send updates)
let publisher: RedisClientType | null = null;

// Subscriber clients (one per SSE connection)
const subscribers = new Map<string, RedisClientType>();

/**
 * Get or create Redis publisher client
 */
export async function getPublisher(): Promise<RedisClientType> {
  if (!publisher) {
    publisher = createClient({
      socket: {
        host: redisConfig.host,
        port: redisConfig.port,
      },
      password: redisConfig.password,
    }) as RedisClientType;

    publisher.on('error', (err) => {
      logger.error(`Redis publisher error: ${err}`);
    });

    await publisher.connect();
    logger.info('Redis publisher connected');
  }
  return publisher;
}

/**
 * Get or create Redis subscriber client for a specific job
 * Note: The caller must set up the message handler after getting the subscriber
 */
export async function getSubscriber(jobId: string): Promise<RedisClientType> {
  if (subscribers.has(jobId)) {
    return subscribers.get(jobId)!;
  }

  const subscriber = createClient({
    socket: {
      host: redisConfig.host,
      port: redisConfig.port,
    },
    password: redisConfig.password,
  }) as RedisClientType;

  subscriber.on('error', (err) => {
    logger.error(`Redis subscriber error for job ${jobId}: ${err}`);
  });

  await subscriber.connect();
  
  // Subscribe to the job channel
  // In Redis v5, subscribe returns a promise and messages are handled via 'message' event
  await subscriber.subscribe(`job:${jobId}`);

  subscribers.set(jobId, subscriber);
  return subscriber;
}

/**
 * Remove subscriber for a job (cleanup)
 */
export async function removeSubscriber(jobId: string): Promise<void> {
  const subscriber = subscribers.get(jobId);
  if (subscriber) {
    try {
      await subscriber.unsubscribe(`job:${jobId}`);
      await subscriber.quit();
    } catch (error) {
      logger.warn(`Error removing subscriber for ${jobId}: ${error}`);
    }
    subscribers.delete(jobId);
  }
}

/**
 * Publish job update to Redis channel
 */
export async function publishJobUpdate(
  jobId: string,
  update: {
    status?: string;
    progress?: number;
    log?: string;
    logs?: string[];
    job?: any;
  }
): Promise<void> {
  try {
    const pub = await getPublisher();
    await pub.publish(`job:${jobId}`, JSON.stringify(update));
  } catch (error) {
    logger.warn(`Failed to publish job update for ${jobId}: ${error}`);
  }
}

/**
 * Cleanup all subscribers (for graceful shutdown)
 */
export async function cleanupSubscribers() {
  for (const [jobId, subscriber] of subscribers.entries()) {
    try {
      await subscriber.unsubscribe(`job:${jobId}`);
      await subscriber.quit();
    } catch (error) {
      logger.warn(`Failed to cleanup subscriber for ${jobId}: ${error}`);
    }
  }
  subscribers.clear();

  if (publisher) {
    try {
      await publisher.quit();
    } catch (error) {
      logger.warn(`Failed to cleanup publisher: ${error}`);
    }
    publisher = null;
  }
}


 * Enables true real-time streaming of job updates to SSE clients
 */

import { createClient, RedisClientType } from 'redis';
import { getRedisConfig } from './config.js';
import { logger } from './logger.js';

const redisConfig = getRedisConfig();

// Publisher client (used by worker to send updates)
let publisher: RedisClientType | null = null;

// Subscriber clients (one per SSE connection)
const subscribers = new Map<string, RedisClientType>();

/**
 * Get or create Redis publisher client
 */
export async function getPublisher(): Promise<RedisClientType> {
  if (!publisher) {
    publisher = createClient({
      socket: {
        host: redisConfig.host,
        port: redisConfig.port,
      },
      password: redisConfig.password,
    }) as RedisClientType;

    publisher.on('error', (err) => {
      logger.error(`Redis publisher error: ${err}`);
    });

    await publisher.connect();
    logger.info('Redis publisher connected');
  }
  return publisher;
}

/**
 * Get or create Redis subscriber client for a specific job
 * Note: The caller must set up the message handler after getting the subscriber
 */
export async function getSubscriber(jobId: string): Promise<RedisClientType> {
  if (subscribers.has(jobId)) {
    return subscribers.get(jobId)!;
  }

  const subscriber = createClient({
    socket: {
      host: redisConfig.host,
      port: redisConfig.port,
    },
    password: redisConfig.password,
  }) as RedisClientType;

  subscriber.on('error', (err) => {
    logger.error(`Redis subscriber error for job ${jobId}: ${err}`);
  });

  await subscriber.connect();
  
  // Subscribe to the job channel
  // In Redis v5, subscribe returns a promise and messages are handled via 'message' event
  await subscriber.subscribe(`job:${jobId}`);

  subscribers.set(jobId, subscriber);
  return subscriber;
}

/**
 * Remove subscriber for a job (cleanup)
 */
export async function removeSubscriber(jobId: string): Promise<void> {
  const subscriber = subscribers.get(jobId);
  if (subscriber) {
    try {
      await subscriber.unsubscribe(`job:${jobId}`);
      await subscriber.quit();
    } catch (error) {
      logger.warn(`Error removing subscriber for ${jobId}: ${error}`);
    }
    subscribers.delete(jobId);
  }
}

/**
 * Publish job update to Redis channel
 */
export async function publishJobUpdate(
  jobId: string,
  update: {
    status?: string;
    progress?: number;
    log?: string;
    logs?: string[];
    job?: any;
  }
): Promise<void> {
  try {
    const pub = await getPublisher();
    await pub.publish(`job:${jobId}`, JSON.stringify(update));
  } catch (error) {
    logger.warn(`Failed to publish job update for ${jobId}: ${error}`);
  }
}

/**
 * Cleanup all subscribers (for graceful shutdown)
 */
export async function cleanupSubscribers() {
  for (const [jobId, subscriber] of subscribers.entries()) {
    try {
      await subscriber.unsubscribe(`job:${jobId}`);
      await subscriber.quit();
    } catch (error) {
      logger.warn(`Failed to cleanup subscriber for ${jobId}: ${error}`);
    }
  }
  subscribers.clear();

  if (publisher) {
    try {
      await publisher.quit();
    } catch (error) {
      logger.warn(`Failed to cleanup publisher: ${error}`);
    }
    publisher = null;
  }
}

