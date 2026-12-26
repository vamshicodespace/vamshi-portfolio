const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
    },
    entity: {
      type: String,
      enum: ['Profile', 'Skill', 'Project', 'SocialLink', 'Resume', 'Message', 'Settings', 'Auth'],
      required: true,
    },
    details: {
      type: String,
      default: '',
      trim: true,
    },
    adminEmail: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
