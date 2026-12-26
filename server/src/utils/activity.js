const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({ action, entity, details = '', adminEmail = '' }) => {
  try {
    await ActivityLog.create({ action, entity, details, adminEmail });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};

module.exports = { logActivity };
