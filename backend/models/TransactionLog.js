const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');

const TransactionLog = sequelize.define('TransactionLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  timestamp: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  serverId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false
  },
  lamport_timestamp: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  details: {
    type: DataTypes.JSONB,
    allowNull: true
  }
}, {
  tableName: 'transactions_log',
  timestamps: false
});

module.exports = TransactionLog;
