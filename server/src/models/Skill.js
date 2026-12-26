const mongoose = require('mongoose');

const SKILL_CATEGORIES = [
  'Frontend',
  'Backend',
  'Programming Languages',
  'Database',
  'Tools',
];

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: SKILL_CATEGORIES,
    },
    icon: {
      type: String,
      default: 'code',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    proficiency: {
      type: Number,
      min: 0,
      max: 100,
      default: 80,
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

skillSchema.index({ enabled: 1, order: 1, createdAt: 1 });

const Skill = mongoose.model('Skill', skillSchema);
Skill.CATEGORIES = SKILL_CATEGORIES;

module.exports = Skill;
