const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'inventory',
  process.env.DB_USER || 'admin',
  process.env.DB_PASSWORD || 'password',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

const connectDB = async (retries = 10) => {
  while (retries) {
    try {
      await sequelize.authenticate();
      console.log(`[${process.env.SERVER_ID || 'server'}] Database connected successfully.`);
      break;
    } catch (error) {
      console.error('Unable to connect to the database, retrying in 3s...', error.message);
      retries -= 1;
      await new Promise(res => setTimeout(res, 3000));
      if (retries === 0) {
        process.exit(1);
      }
    }
  }
};

module.exports = { sequelize, connectDB };
