const mongoose = require('mongoose');

const visitorAnalyticsSchema = new mongoose.Schema(
  {
    yearMonth: {
      type: String,
      required: true,
      unique: true,
      match: /^\d{4}-\d{2}$/,
    },
    label: {
      type: String,
      required: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    uniqueCount: {
      type: Number,
      default: 0,
    },
    visitorHashes: {
      type: [String],
      default: [],
      select: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('VisitorAnalytics', visitorAnalyticsSchema);
