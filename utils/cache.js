const redis = require('redis');
const logger = require('./logger');

let client;
let isRedisReady = false;

// Create the client
client = redis.createClient({
  url: process.env.REDIS_URL || 'redis://127.0.0.1:6379'
});

client.on('connect', () => {
  isRedisReady = true;
  logger.info('Redis connected successfully.');
});

client.on('error', (err) => {
  isRedisReady = false;
  // Minimize log spam for connection failures
  if (err.code !== 'ECONNREFUSED') {
    logger.error('Redis error occurred:', err);
  }
});

// Modern redis requires connect() call
client.connect().catch((err) => {
  logger.warn('Redis connection failed. Caching is disabled. Falling back to MongoDB.', { error: err.message });
});

/**
 * Get item from cache
 */
const get = async (key) => {
  if (!isRedisReady) return null;
  try {
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    logger.error(`Redis GET error for key ${key}:`, err);
    return null;
  }
};

/**
 * Set item in cache with TTL (Time to Live)
 */
const set = async (key, value, ttlSeconds = 3600) => {
  if (!isRedisReady) return;
  try {
    const dataStr = JSON.stringify(value);
    await client.setEx(key, ttlSeconds, dataStr);
  } catch (err) {
    logger.error(`Redis SETEX error for key ${key}:`, err);
  }
};

/**
 * Delete key(s) from cache
 */
const del = async (key) => {
  if (!isRedisReady) return;
  try {
    await client.del(key);
  } catch (err) {
    logger.error(`Redis DEL error for key ${key}:`, err);
  }
};

/**
 * Invalidate keys matching a pattern (e.g. "restaurants:list:*")
 */
const delPattern = async (pattern) => {
  if (!isRedisReady) return;
  try {
    const keys = await client.keys(pattern);
    if (keys && keys.length > 0) {
      await client.del(keys);
      logger.info(`Invalidated cache pattern "${pattern}". Deleted ${keys.length} keys.`);
    }
  } catch (err) {
    logger.error(`Redis DEL pattern error for ${pattern}:`, err);
  }
};

module.exports = {
  client,
  get,
  set,
  del,
  delPattern,
  isReady: () => isRedisReady
};
