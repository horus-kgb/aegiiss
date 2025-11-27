/**
 * AEGIS Tool Runner - Main Entry Point
 * Starts the BullMQ worker to process jobs from Redis queue
 * Also starts REST API server for job management
 */

import { loadConfig, getRunnerPort } from './config.js';
import { logger } from './logger.js';
import { createWorker } from './worker.js';
import { startApiServer } from './api.js';

// Load and validate configuration
try {
  loadConfig();
  logger.info('Configuration loaded successfully');
} catch (error) {
  logger.error(`Configuration error: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}

// Create and start worker
const worker = createWorker();

// Start API server
const apiPort = getRunnerPort();
const apiServer = startApiServer(apiPort);

// Graceful shutdown
const shutdown = async () => {
  logger.info('Shutting down...');
  
  // Cleanup Redis subscribers
  try {
    const { cleanupSubscribers } = await import('./realtime.js');
    await cleanupSubscribers();
  } catch (error) {
    logger.warn(`Failed to cleanup Redis subscribers: ${error}`);
  }
  
  apiServer.close(() => {
    logger.info('API server closed');
  });
  await worker.close();

process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

logger.info('AEGIS Tool Runner started (Worker + API)');
