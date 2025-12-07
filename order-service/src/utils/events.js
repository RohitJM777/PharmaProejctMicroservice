exports.emitEvent = (event, payload) => {
  console.log(`EVENT => ${event}`, payload);
};

// Later we will connect Redis or Kafka — but for now, simple decoupled events: