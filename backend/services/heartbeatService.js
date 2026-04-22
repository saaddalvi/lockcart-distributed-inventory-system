const { redisClient } = require('../utils/redis');

const startHeartbeat = () => {
  const serverId = process.env.SERVER_ID || 'unknown-server';
  const interval = 5000; // 5 seconds

  setInterval(async () => {
    try {
      // Set a key with TTL of 10 seconds. If missing, node is considered DOWN.
      await redisClient.set(`health:${serverId}`, 'alive', {
        EX: 10
      });
      // console.log(`[${serverId}] Heartbeat sent.`);
    } catch (error) {
      console.error(`[${serverId}] Failed to send heartbeat:`, error);
    }
  }, interval);
};

module.exports = { startHeartbeat };
