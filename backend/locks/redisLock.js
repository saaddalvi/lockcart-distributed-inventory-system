const { redisClient } = require('../utils/redis');

/**
 * Acquire a distributed lock for a given resource.
 * @param {string} resource - The resource to lock (e.g., "product:1")
 * @param {string} lockValue - Unique identifier for the lock owner (e.g., "server1:user123")
 * @param {number} ttlSeconds - Time to live for the lock in seconds
 * @returns {boolean} True if lock acquired, false otherwise
 */
const acquireLock = async (resource, lockValue, ttlSeconds = 5) => {
  const lockKey = `lock:${resource}`;
  
  // Try to set the key only if it does not exist (NX) and set expiration (EX)
  const result = await redisClient.set(lockKey, lockValue, {
    NX: true,
    EX: ttlSeconds
  });

  return result === 'OK';
};

/**
 * Release a distributed lock securely using Lua script.
 * Ensures that only the owner who acquired the lock can release it.
 * @param {string} resource - The resource locked
 * @param {string} lockValue - Unique identifier for the lock owner
 * @returns {boolean} True if released successfully, false otherwise
 */
const releaseLock = async (resource, lockValue) => {
  const lockKey = `lock:${resource}`;
  const script = `
    if redis.call("get", KEYS[1]) == ARGV[1] then
      return redis.call("del", KEYS[1])
    else
      return 0
    end
  `;

  const result = await redisClient.eval(script, {
    keys: [lockKey],
    arguments: [lockValue]
  });

  return result === 1;
};

module.exports = {
  acquireLock,
  releaseLock
};
