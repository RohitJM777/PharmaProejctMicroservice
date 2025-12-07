const { sendMail } = require('../utils/mailer');
const { emit } = require('../sockets/socket');

/**
 * POST /api/notify/event
 * Accepts { eventType, payload, emailTo, socketRoom }
 * Services (order, pharmacy, wholesaler) POST events here.
 */
async function handleEvent(req, res) {
  try {
    const { eventType, payload, emailTo, socketRoom, subject, text, html } = req.body;

    // Broadcast via Socket.io
    emit(eventType, payload, socketRoom || null);

    // Send email if requested
    if (emailTo) {
      try {
        await sendMail({
          to: emailTo,
          subject: subject || `MediPharma: ${eventType}`,
          text: text || JSON.stringify(payload),
          html: html || `<pre>${JSON.stringify(payload,null,2)}</pre>`
        });
      } catch (mailErr) {
        console.warn('Mail send failed:', mailErr.message);
        // continue; we still return success for event broadcast
      }
    }

    // Return accepted
    return res.status(202).json({ ok: true, message: 'Event accepted', eventType });
  } catch (err) {
    console.error('handleEvent error', err);
    return res.status(500).json({ ok: false, error: err.message });
  }
}

/**
 * GET /api/notify/health
 */
function health(req, res) {
  res.json({ ok: true, service: 'notification-service' });
}

module.exports = { handleEvent, health };
