# Distributed E-Commerce Inventory System

A production-grade distributed system simulating an e-commerce platform with concurrent stock reservation and distributed locking mechanisms. Built with Next.js, Node.js, PostgreSQL, Redis, and Nginx.

## Architecture

* **Frontend**: Next.js (App Router), Tailwind CSS
* **Backend**: Node.js, Express, Sequelize
* **Database**: PostgreSQL (Persistent Storage)
* **Cache & Lock Manager**: Redis
* **Load Balancer**: Nginx (Round Robin)

## Core Features

1. **Distributed Locking**: Prevents race conditions using Redis (`SET NX EX`). Guarantees no negative stock even when hundreds of users try to buy the last item simultaneously.
2. **Lamport Logical Clocks**: Implements causal ordering across distributed nodes. Transactions are logged with `serverId` and a strict strictly increasing logical timestamp.
3. **Fault Tolerance & Load Balancing**: Nginx load balances traffic across 3 Node.js instances. If one goes down, traffic is routed to the remaining healthy ones.
4. **Health Monitoring**: Nodes send heartbeats to Redis. The Admin Dashboard monitors node health in real time.

## Setup & Run

### Prerequisites
* Docker
* Docker Compose

### Start the Cluster
```bash
docker-compose up --build
```

### Accessing the Application
* **Frontend**: http://localhost:3001
* **Nginx Load Balancer (API Gateway)**: http://localhost:8080
* **Admin Dashboard**: http://localhost:3001/admin
* **Transaction Logs**: http://localhost:3001/logs

## Simulating Scenarios

1. **Concurrency Check**: Open multiple browser tabs, go to the Shop page, and click "Reserve Item" on a product with 1 stock at the exact same time. The first one will acquire the Redis lock, decrement the database, and store a temporary reservation (10 minutes). The second one will fail gracefully.
2. **Node Failure**: Run `docker stop app-server-1`. Open the Admin Dashboard. Wait 10 seconds. You will see `app-server-1` marked as "Down", while `app-server-2` and `app-server-3` continue serving traffic seamlessly.
