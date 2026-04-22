const { Product, TransactionLog } = require('../models');
const { acquireLock, releaseLock } = require('../locks/redisLock');
const { redisClient } = require('../utils/redis');
const lamportClock = require('../utils/lamportClock');
const { sequelize } = require('../utils/db');

const reserveProduct = async (req, res) => {
  const { id: productId } = req.params;
  const { userId } = req.body;
  const serverId = process.env.SERVER_ID || 'unknown-server';

  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  // Increment clock for this request
  lamportClock.tick();

  const lockValue = `${serverId}:${userId}`;
  
  // Try to acquire lock for 5 seconds to perform DB operations
  const isLocked = await acquireLock(productId, lockValue, 5);

  if (!isLocked) {
    return res.status(429).json({ error: 'Item is being reserved by another user' });
  }

  // Start transaction
  const transaction = await sequelize.transaction();

  try {
    const product = await Product.findByPk(productId, { transaction });

    if (!product) {
      await releaseLock(productId, lockValue);
      await transaction.rollback();
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.total_stock <= 0) {
      await releaseLock(productId, lockValue);
      await transaction.rollback();
      return res.status(400).json({ error: 'Product is out of stock' });
    }

    // Decrement stock
    product.total_stock -= 1;
    // For simplicity, we'll just take it from the first warehouse that has stock
    const warehouses = { ...product.warehouse_distribution };
    for (const [warehouse, stock] of Object.entries(warehouses)) {
      if (stock > 0) {
        warehouses[warehouse] -= 1;
        break;
      }
    }
    product.warehouse_distribution = warehouses;
    await product.save({ transaction });

    // Store reservation in Redis (TTL: 600s = 10 mins)
    const reservationKey = `reservation:${productId}:${userId}`;
    await redisClient.set(reservationKey, JSON.stringify({
      productId,
      userId,
      timestamp: new Date().toISOString()
    }), { EX: 600 });

    // Log the transaction
    await TransactionLog.create({
      serverId,
      action: 'reserve',
      lamport_timestamp: lamportClock.getTime(),
      details: { productId, userId }
    }, { transaction });

    await transaction.commit();
    await releaseLock(productId, lockValue);

    res.json({ message: 'Reservation successful', productId, userId });
  } catch (error) {
    console.error('Reservation error:', error);
    await transaction.rollback();
    await releaseLock(productId, lockValue);
    res.status(500).json({ error: 'Internal server error during reservation' });
  }
};

module.exports = {
  reserveProduct
};
