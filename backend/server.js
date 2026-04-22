require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./utils/db');
const { connectRedis } = require('./utils/redis');
const { syncDB } = require('./models');
const { startHeartbeat } = require('./services/heartbeatService');
const routes = require('./routes');
const lamportClock = require('./utils/lamportClock');

const app = express();
const port = process.env.PORT || 3000;
const serverId = process.env.SERVER_ID || 'unknown-server';

app.use(cors());
app.use(express.json());

// Middleware to extract Lamport clock from headers (if communicating between services)
app.use((req, res, next) => {
  const clientClock = req.headers['x-lamport-clock'];
  if (clientClock) {
    lamportClock.update(parseInt(clientClock, 10));
  }
  next();
});

// Middleware to attach Lamport clock to responses
app.use((req, res, next) => {
  const originalSend = res.send;
  res.send = function (body) {
    res.setHeader('x-lamport-clock', lamportClock.getTime());
    originalSend.call(this, body);
  };
  next();
});

app.use('/api', routes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', serverId, clock: lamportClock.getTime() });
});

const startServer = async () => {
  await connectDB();
  await connectRedis();
  
  // In a multi-instance setup, you'd typically want only one instance to seed the DB,
  // but for simplicity, we'll let syncDB handle it (force: false won't drop tables,
  // and count === 0 prevents duplicate seeding).
  // Delaying slightly based on server ID to prevent race condition on seeding
  const delay = serverId === 'app-server-1' ? 0 : 5000;
  setTimeout(async () => {
    await syncDB();
  }, delay);

  startHeartbeat();

  app.listen(port, () => {
    console.log(`[${serverId}] Server listening on port ${port}`);
  });
};

startServer();
