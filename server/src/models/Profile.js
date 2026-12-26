const mongoose = require('mongoose');

const statSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, default: '', trim: true },
    dynamicKey: {
      type: String,
      enum: ['none', 'projects', 'skills', 'categories', 'featured'],
      default: 'none',
    },
  },
  { _id: false }
);

const highlightSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    icon: { type: String, default: 'code', trim: true },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    tagline: { type: String, default: '', trim: true },
    shortIntro: { type: String, default: '', trim: true },
    aboutParagraphs: { type: [String], default: [] },
    education: { type: String, default: '', trim: true },
    educationBadge: {
      top: { type: String, default: 'CSE' },
      bottom: { type: String, default: 'Student' },
    },
    location: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    availabilityText: { type: String, default: 'Open for opportunities', trim: true },
    isAvailable: { type: Boolean, default: true },
    profileImage: { type: String, default: '', trim: true },
    resumeUrl: { type: String, default: '', trim: true },
    resumeOriginalName: { type: String, default: '', trim: true },
    resumeIsLocal: { type: Boolean, default: false },
    resumeUpdatedAt: { type: Date, default: null },
    roles: { type: [String], default: [] },
    stats: { type: [statSchema], default: [] },
    aboutHighlights: { type: [highlightSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);
