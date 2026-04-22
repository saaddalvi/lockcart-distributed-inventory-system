const redis = require('redis');

const redisClient = redis.createClient({
  url: `redis://${process.env.REDIS_HOST || 'localhost'}:6379`
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));

const connectRedis = async () => {
  try {
    await redisClient.connect();
    console.log(`[${process.env.SERVER_ID || 'server'}] Redis connected successfully.`);
  } catch (error) {
    console.error('Unable to connect to Redis:', error);
  }
};

module.exports = { redisClient, connectRedis };
