const Notification = require('../models/Notification');

const createNotification = async ({ recipient, complaint = null, title, message }) => {
  if (!recipient) return null;

  return Notification.create({
    recipient,
    complaint,
    title,
    message,
  });
};

module.exports = { createNotification };
