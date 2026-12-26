const mongoose = require('mongoose');

const socialLinkSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: true,
      trim: true,
    },
    icon: {
      type: String,
      default: 'globe',
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    enabled: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

socialLinkSchema.index({ enabled: 1, order: 1 });

module.exports = mongoose.model('SocialLink', socialLinkSchema);
