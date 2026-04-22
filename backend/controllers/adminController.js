const { Product, TransactionLog } = require('../models');
const { redisClient } = require('../utils/redis');

const getDashboard = async (req, res) => {
  try {
    const products = await Product.findAll();
    
    let totalStock = 0;
    const warehouseStock = {};
    const lowStockAlerts = [];

    products.forEach(p => {
      totalStock += p.total_stock;
      if (p.total_stock < 10) {
        lowStockAlerts.push(p);
      }
      
      for (const [warehouse, stock] of Object.entries(p.warehouse_distribution)) {
        warehouseStock[warehouse] = (warehouseStock[warehouse] || 0) + stock;
      }
    });

    res.json({
      totalStock,
      warehouseStock,
      lowStockAlerts
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

const getHealth = async (req, res) => {
  try {
    const servers = ['app-server-1', 'app-server-2', 'app-server-3'];
    const healthStatus = {};

    for (const server of servers) {
      const status = await redisClient.get(`health:${server}`);
      healthStatus[server] = status === 'alive' ? 'Live' : 'Down';
    }

    res.json(healthStatus);
  } catch (error) {
    console.error('Error fetching health status:', error);
    res.status(500).json({ error: 'Failed to fetch health status' });
  }
};

const getLogs = async (req, res) => {
  try {
    const logs = await TransactionLog.findAll({
      order: [['lamport_timestamp', 'DESC'], ['timestamp', 'DESC']],
      limit: 100
    });
    res.json(logs);
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
};

module.exports = {
  getDashboard,
  getHealth,
  getLogs
};
