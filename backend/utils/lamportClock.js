class LamportClock {
  constructor() {
    this.counter = 0;
  }

  // Increment the clock before any local event (e.g. processing a request)
  tick() {
    this.counter += 1;
    return this.counter;
  }

  // Update clock based on a received timestamp (e.g. from another node/request)
  update(receivedTimestamp) {
    this.counter = Math.max(this.counter, receivedTimestamp) + 1;
    return this.counter;
  }

  // Get current timestamp
  getTime() {
    return this.counter;
  }
}

// Export a singleton instance per server
const clock = new LamportClock();
module.exports = clock;
