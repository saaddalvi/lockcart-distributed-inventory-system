const { sequelize } = require('../utils/db');
const Product = require('./Product');
const TransactionLog = require('./TransactionLog');

const syncDB = async () => {
  try {
    await sequelize.sync({ force: false });
    
    // Seed data if empty
    const count = await Product.count();
    if (count === 0) {
      await Product.bulkCreate([
        {
          name: 'Wireless Headphones',
          total_stock: 100,
          warehouse_distribution: { Mumbai: 50, Pune: 50 }
        },
        {
          name: 'Mechanical Keyboard',
          total_stock: 50,
          warehouse_distribution: { Mumbai: 20, Pune: 30 }
        },
        {
          name: 'Gaming Mouse',
          total_stock: 10, // low stock scenario
          warehouse_distribution: { Mumbai: 5, Pune: 5 }
        }
      ]);
      console.log('Database seeded with initial products.');
    }
  } catch (error) {
    console.error('Error syncing database:', error);
  }
};

module.exports = {
  Product,
  TransactionLog,
  syncDB
};
