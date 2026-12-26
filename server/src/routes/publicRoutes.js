const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const rateLimit = require('express-rate-limit');
const Profile = require('../models/Profile');
const Skill = require('../models/Skill');
const Project = require('../models/Project');
const SocialLink = require('../models/SocialLink');
const ContactMessage = require('../models/ContactMessage');
const WebsiteSettings = require('../models/WebsiteSettings');
const VisitorAnalytics = require('../models/VisitorAnalytics');
const { RESUME_DIR } = require('../middleware/upload');
const { isValidEmail } = require('../utils/validators');

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many messages sent. Please wait a few minutes and try again.' },
});

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getCurrentMonthInfo = () => {
  const now = new Date();
  const year = now.getFullYear();
  const monthIdx = now.getMonth();
  const yearMonth = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
  const label = `${MONTH_NAMES[monthIdx]} ${year}`;
  return { yearMonth, label };
};

// GET /api/portfolio — full public payload for dynamic rendering
router.get('/portfolio', async (_req, res, next) => {
  try {
    const [profile, skills, projects, socialLinks, settings] = await Promise.all([
      Profile.findOne().lean(),
      Skill.find({ enabled: true }).sort({ order: 1, createdAt: 1 }).lean(),
      Project.find({ enabled: true }).sort({ featured: -1, order: 1, createdAt: -1 }).lean(),
      SocialLink.find({ enabled: true }).sort({ order: 1, createdAt: 1 }).lean(),
      WebsiteSettings.findOne().lean(),
    ]);

    const uniqueCategories = new Set(skills.map((s) => s.category)).size;
    const featuredCount = projects.filter((p) => p.featured).length;

    const dynamicValues = {
      projects: projects.length,
      skills: skills.length,
      categories: uniqueCategories,
      featured: featuredCount,
    };

    const resolvedStats = (profile?.stats || []).map((item) => ({
      label: item.label,
      value:
        item.dynamicKey && item.dynamicKey !== 'none'
          ? String(dynamicValues[item.dynamicKey] ?? 0)
          : item.value || '0',
      dynamicKey: item.dynamicKey || 'none',
    }));

    const navLinks = (settings?.navLinks || [])
      .filter((item) => item.enabled !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    const footerQuickLinks = (settings?.footerQuickLinks || [])
      .filter((item) => item.enabled !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    return res.json({
      profile: profile ? { ...profile, resolvedStats } : null,
      skills,
      skillCategories: Skill.CATEGORIES,
      projects,
      socialLinks,
      settings: settings ? { ...settings, navLinks, footerQuickLinks } : null,
      stats: dynamicValues,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/analytics/visit — privacy-friendly visit tracker
router.post('/analytics/visit', async (req, res, next) => {
  try {
    const { yearMonth, label } = getCurrentMonthInfo();
    const rawId = `${req.ip || 'anon'}|${req.headers['user-agent'] || 'ua'}|${yearMonth}`;
    const visitorHash = crypto
      .createHash('sha256')
      .update(rawId + (process.env.JWT_SECRET || 'portfolio'))
      .digest('hex')
      .slice(0, 24);

    const existing = await VisitorAnalytics.findOne({ yearMonth }).select('+visitorHashes');

    if (!existing) {
      await VisitorAnalytics.create({
        yearMonth,
        label,
        views: 1,
        uniqueCount: 1,
        visitorHashes: [visitorHash],
      });
      return res.status(201).json({ tracked: true, unique: true });
    }

    const isUnique = !existing.visitorHashes.includes(visitorHash);
    existing.views += 1;
    if (isUnique && existing.visitorHashes.length < 10000) {
      existing.visitorHashes.push(visitorHash);
      existing.uniqueCount += 1;
    } else if (isUnique) {
      existing.uniqueCount += 1;
    }
    await existing.save();

    return res.json({ tracked: true, unique: isUnique });
  } catch (err) {
    return next(err);
  }
});

// POST /api/contact — store visitor contact message
router.post('/contact', contactLimiter, async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body || {};

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: 'Please enter your name (at least 2 characters).' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!message || typeof message !== 'string' || message.trim().length < 10) {
      return res.status(400).json({ message: 'Please write a message of at least 10 characters.' });
    }

    const saved = await ContactMessage.create({
      name: name.trim().slice(0, 120),
      email: email.trim().toLowerCase().slice(0, 180),
      subject: (subject && String(subject).trim()) ? String(subject).trim().slice(0, 200) : 'Portfolio Inquiry',
      message: message.trim().slice(0, 5000),
    });

    return res.status(201).json({
      message: 'Thank you for reaching out! Your message has been sent successfully.',
      id: saved._id,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/resume/download — download local PDF or redirect to external resume URL
router.get('/resume/download', async (_req, res, next) => {
  try {
    const profile = await Profile.findOne().lean();
    if (!profile || !profile.resumeUrl) {
      return res.status(404).json({ message: 'Resume is not currently available.' });
    }

    if (profile.resumeIsLocal) {
      const filename = path.basename(profile.resumeUrl);
      const filePath = path.join(RESUME_DIR, filename);
      if (fs.existsSync(filePath)) {
        const downloadName = profile.resumeOriginalName || 'Godadhati_Vamshi_Resume.pdf';
        return res.download(filePath, downloadName);
      }
      return res.status(404).json({ message: 'Resume file could not be found on the server.' });
    }

    return res.redirect(profile.resumeUrl);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
