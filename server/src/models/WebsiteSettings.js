const mongoose = require('mongoose');

const navItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const websiteSettingsSchema = new mongoose.Schema(
  {
    siteTitle: {
      type: String,
      default: 'Godadhati Vamshi | Full Stack Developer',
      trim: true,
    },
    metaDescription: {
      type: String,
      default: 'Portfolio of Godadhati Vamshi — Full Stack Developer and Computer Science Engineering Student building modern digital experiences.',
      trim: true,
    },
    logoText: {
      type: String,
      default: 'Vamshi',
      trim: true,
    },
    logoImage: {
      type: String,
      default: '',
      trim: true,
    },
    themeColors: {
      background: { type: String, default: '#FAFBF9' },
      surface: { type: String, default: '#FFFFFF' },
      sage: { type: String, default: '#E9F0EA' },
      accent: { type: String, default: '#1E5631' },
      accentDark: { type: String, default: '#163F24' },
      accentSoft: { type: String, default: '#3D7A52' },
      text: { type: String, default: '#16211A' },
      muted: { type: String, default: '#526358' },
    },
    navLinks: {
      type: [navItemSchema],
      default: [],
    },
    footerTagline: {
      type: String,
      default: 'Building Modern Digital Experiences Through Code.',
      trim: true,
    },
    footerCopyright: {
      type: String,
      default: '© 2026 Godadhati Vamshi. All rights reserved.',
      trim: true,
    },
    footerQuickLinks: {
      type: [navItemSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WebsiteSettings', websiteSettingsSchema);
