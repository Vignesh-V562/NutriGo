const { Queue, Worker } = require('bullmq');
const Redis = require('ioredis');
const logger = require('./logger');

const redisConnection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  enableOfflineQueue: false
};

let notificationQueue;
let isQueueEnabled = false;
let redisClient;

// Initialize connection and Queue if not in a test environment
if (process.env.NODE_ENV !== 'test') {
  try {
    redisClient = new Redis(redisConnection);

    redisClient.on('connect', () => {
      isQueueEnabled = true;
      logger.info('Queue Redis connected successfully.');

      notificationQueue = new Queue('notificationQueue', {
        connection: redisClient
      });

      // Initialize Worker only when Redis is connected to avoid offline unhandled error events
      try {
        const worker = new Worker('notificationQueue', async (job) => {
          await processNotificationJob(job.name, job.data);
        }, {
          connection: redisClient
        });

        worker.on('error', (err) => {
          // Quiet connection issues to avoid spamming the log
        });

        worker.on('completed', (job) => {
          logger.info(`Background job completed: ${job.name} (ID: ${job.id})`);
        });

        worker.on('failed', (job, err) => {
          logger.error(`Background job failed: ${job ? job.name : 'unknown'} with error:`, err);
        });
      } catch (err) {
        logger.error('Failed to start BullMQ Worker:', err);
      }
    });

    redisClient.on('error', (err) => {
      isQueueEnabled = false;
    });
  } catch (err) {
    logger.error('Failed to initialize BullMQ Queue:', err);
  }
}

// Core job handler logic
const processNotificationJob = async (jobName, data) => {
  logger.info(`[NotificationService] Processing job "${jobName}" with data:`, data);
  const emailService = require('./email');
  
  switch (jobName) {
    case 'welcomeEmail':
      await emailService.sendWelcomeEmail(data.email, data.name);
      break;
    case 'orderConfirmation':
      await emailService.sendOrderConfirmation(data.email, data.order);
      break;
    case 'orderStatusUpdate':
      await emailService.sendStatusUpdate(data.email, data.orderId, data.status);
      break;
    default:
      logger.warn(`Unknown job type: ${jobName}`);
  }
};

// Queue pushing wrapper
const addNotificationJob = async (jobName, data) => {
  if (isQueueEnabled && notificationQueue) {
    try {
      const job = await notificationQueue.add(jobName, data, {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000
        }
      });
      logger.info(`Queued background job: ${jobName} (ID: ${job.id})`);
      return job;
    } catch (err) {
      logger.error(`Failed to queue job ${jobName}, falling back to inline:`, err);
      await processNotificationJob(jobName, data);
    }
  } else {
    // Falls back to inline synchronous processing in test and dev offline modes
    logger.info(`Queue inactive. Processing job inline: ${jobName}`);
    await processNotificationJob(jobName, data);
  }
};

module.exports = {
  addNotificationJob,
  processNotificationJob
};
