const axios = require('axios');

exports.emitEvent = async (event, payload) => {
  console.log('Wholesaler event:', event, payload && { id: payload._id || null });
  const callback = process.env.NOTIFICATION_CALLBACK_URL;
  if (callback) {
    try {
      await axios.post(callback, { event, payload }, { timeout: 5000 });
    } catch (err) {
      console.warn('Event callback failed', err.message);
    }
  }
};
