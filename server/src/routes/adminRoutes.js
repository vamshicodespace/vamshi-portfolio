const path = require('path');
const fs = require('fs');
const express = require('express');
const Profile = require('../models/Profile');
const Skill = require('../models/Skill');
const Project = require('../models/Project');
const SocialLink = require('../models/SocialLink');
const ContactMessage = require('../models/ContactMessage');
const WebsiteSettings = require('../models/WebsiteSettings');
const VisitorAnalytics = require('../models/VisitorAnalytics');
const ActivityLog = require('../models/ActivityLog');
const { protect } = require('../middleware/auth');
const { uploadImage, uploadResume, RESUME_DIR } = require('../middleware/upload');
const { logActivity } = require('../utils/activity');
const { isValidEmail, isSafeUrl, isValidHexColor, sanitizeStringArray } = require('../utils/validators');

const router = express.Router();

// Every admin route requires a valid JWT
router.use(protect);

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const buildLastSixMonths = (docs) => {
  const map = new Map(docs.map((d) => [d.yearMonth, d]));
  const result = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = `${MONTH_NAMES[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`;
    const record = map.get(yearMonth);
    result.push({
      yearMonth,
      label,
      views: record ? record.views : 0,
      unique: record ? record.uniqueCount : 0,
    });
  }
  return result;
};

// ===== DASHBOARD =====
router.get('/dashboard', async (_req, res, next) => {
  try {
    const [
      totalProjects,
      featuredProjects,
      totalSkills,
      activeSkills,
      totalMessages,
      unreadMessages,
      totalSocials,
      analyticsDocs,
      recentMessages,
      recentUpdates,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ featured: true }),
      Skill.countDocuments(),
      Skill.countDocuments({ enabled: true }),
      ContactMessage.countDocuments(),
      ContactMessage.countDocuments({ isRead: false }),
      SocialLink.countDocuments({ enabled: true }),
      VisitorAnalytics.find().sort({ yearMonth: 1 }).lean(),
      ContactMessage.find().sort({ createdAt: -1 }).limit(5).lean(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);

    const totalVisitors = analyticsDocs.reduce((sum, item) => sum + (item.views || 0), 0);
    const totalUniqueVisitors = analyticsDocs.reduce((sum, item) => sum + (item.uniqueCount || 0), 0);
    const visitorSeries = buildLastSixMonths(analyticsDocs);

    return res.json({
      summary: {
        totalVisitors,
        totalUniqueVisitors,
        totalProjects,
        featuredProjects,
        totalSkills,
        activeSkills,
        totalMessages,
        unreadMessages,
        totalSocials,
      },
      visitorSeries,
      recentMessages,
      recentUpdates,
    });
  } catch (err) {
    return next(err);
  }
});

// ===== IMAGE UPLOAD HELPER =====
router.post('/upload/image', (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'Image upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Please choose an image file to upload.' });
    }
    const url = `/uploads/images/${req.file.filename}`;
    return res.status(201).json({ url, filename: req.file.filename });
  });
});

// ===== PROFILE MANAGEMENT =====
router.get('/profile', async (_req, res, next) => {
  try {
    const profile = await Profile.findOne().lean();
    return res.json({ profile });
  } catch (err) {
    return next(err);
  }
});

router.put('/profile', async (req, res, next) => {
  try {
    const body = req.body || {};
    if (body.email && !isValidEmail(body.email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (body.profileImage && !isSafeUrl(body.profileImage)) {
      return res.status(400).json({ message: 'Profile image must be a valid HTTP(S) or uploaded path.' });
    }

    const update = {
      name: String(body.name || '').trim(),
      title: String(body.title || '').trim(),
      tagline: String(body.tagline || '').trim(),
      shortIntro: String(body.shortIntro || '').trim(),
      aboutParagraphs: Array.isArray(body.aboutParagraphs)
        ? body.aboutParagraphs.map((p) => String(p || '').trim()).filter(Boolean)
        : String(body.aboutParagraphs || '')
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean),
      education: String(body.education || '').trim(),
      educationBadge: {
        top: String(body.educationBadge?.top || 'CSE').trim(),
        bottom: String(body.educationBadge?.bottom || 'Student').trim(),
      },
      location: String(body.location || '').trim(),
      email: String(body.email || '').trim(),
      phone: String(body.phone || '').trim(),
      availabilityText: String(body.availabilityText || 'Open for opportunities').trim(),
      isAvailable: Boolean(body.isAvailable),
      profileImage: String(body.profileImage || '').trim(),
      roles: sanitizeStringArray(body.roles),
      stats: Array.isArray(body.stats)
        ? body.stats
            .filter((s) => s && s.label)
            .map((s) => ({
              label: String(s.label).trim(),
              value: String(s.value || '').trim(),
              dynamicKey: ['none', 'projects', 'skills', 'categories', 'featured'].includes(s.dynamicKey)
                ? s.dynamicKey
                : 'none',
            }))
        : undefined,
      aboutHighlights: Array.isArray(body.aboutHighlights)
        ? body.aboutHighlights
            .filter((h) => h && h.title)
            .map((h) => ({
              title: String(h.title).trim(),
              description: String(h.description || '').trim(),
              icon: String(h.icon || 'code').trim(),
            }))
        : undefined,
    };

    if (!update.name || !update.title) {
      return res.status(400).json({ message: 'Name and professional title are required.' });
    }

    Object.keys(update).forEach((key) => update[key] === undefined && delete update[key]);

    const profile = await Profile.findOneAndUpdate({}, { $set: update }, { new: true, upsert: true });

    await logActivity({
      action: 'Updated profile',
      entity: 'Profile',
      details: `${profile.name} — ${profile.title}`,
      adminEmail: req.admin.email,
    });

    return res.json({ profile, message: 'Profile saved successfully.' });
  } catch (err) {
    return next(err);
  }
});

// ===== SKILLS MANAGEMENT =====
router.get('/skills', async (_req, res, next) => {
  try {
    const skills = await Skill.find().sort({ order: 1, createdAt: 1 }).lean();
    return res.json({ skills, categories: Skill.CATEGORIES });
  } catch (err) {
    return next(err);
  }
});

router.post('/skills', async (req, res, next) => {
  try {
    const { name, category, icon, description, proficiency, order, enabled } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Skill name is required.' });
    }
    if (!Skill.CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Please select a valid skill category.' });
    }
    if (icon && icon.includes('/') && !isSafeUrl(icon)) {
      return res.status(400).json({ message: 'Icon URL must be valid.' });
    }

    const maxOrderDoc = await Skill.findOne().sort({ order: -1 }).lean();
    const skill = await Skill.create({
      name: String(name).trim(),
      category,
      icon: String(icon || 'code').trim(),
      description: String(description || '').trim(),
      proficiency: Math.min(100, Math.max(0, Number(proficiency ?? 80))),
      order: order !== undefined && order !== '' ? Number(order) : (maxOrderDoc?.order || 0) + 1,
      enabled: enabled !== undefined ? Boolean(enabled) : true,
    });

    await logActivity({
      action: 'Added skill',
      entity: 'Skill',
      details: `${skill.name} (${skill.category})`,
      adminEmail: req.admin.email,
    });

    return res.status(201).json({ skill, message: 'Skill added successfully.' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/skills/reorder', async (req, res, next) => {
  try {
    const { items } = req.body || {};
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: 'Invalid reorder payload.' });
    }
    const ops = items.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { order: Number(item.order) || 0 } },
      },
    }));
    if (ops.length > 0) await Skill.bulkWrite(ops);
    await logActivity({
      action: 'Reordered skills',
      entity: 'Skill',
      details: `Updated order for ${ops.length} skills`,
      adminEmail: req.admin.email,
    });
    return res.json({ message: 'Skill order updated.' });
  } catch (err) {
    return next(err);
  }
});

router.put('/skills/:id', async (req, res, next) => {
  try {
    const { name, category, icon, description, proficiency, order, enabled } = req.body || {};
    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({ message: 'Skill name cannot be empty.' });
    }
    if (category !== undefined && !Skill.CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Invalid skill category.' });
    }
    if (icon && icon.includes('/') && !isSafeUrl(icon)) {
      return res.status(400).json({ message: 'Icon URL must be valid.' });
    }

    const skill = await Skill.findById(req.params.id);
    if (!skill) return res.status(404).json({ message: 'Skill not found.' });

    if (name !== undefined) skill.name = String(name).trim();
    if (category !== undefined) skill.category = category;
    if (icon !== undefined) skill.icon = String(icon).trim();
    if (description !== undefined) skill.description = String(description).trim();
    if (proficiency !== undefined) skill.proficiency = Math.min(100, Math.max(0, Number(proficiency)));
    if (order !== undefined && order !== '') skill.order = Number(order);
    if (enabled !== undefined) skill.enabled = Boolean(enabled);

    await skill.save();

    await logActivity({
      action: 'Updated skill',
      entity: 'Skill',
      details: `${skill.name} (${skill.enabled ? 'Enabled' : 'Hidden'})`,
      adminEmail: req.admin.email,
    });

    return res.json({ skill, message: 'Skill updated successfully.' });
  } catch (err) {
    return next(err);
  }
});

router.delete('/skills/:id', async (req, res, next) => {
  try {
    const skill = await Skill.findByIdAndDelete(req.params.id);
    if (!skill) return res.status(404).json({ message: 'Skill not found.' });

    await logActivity({
      action: 'Deleted skill',
      entity: 'Skill',
      details: skill.name,
      adminEmail: req.admin.email,
    });

    return res.json({ message: 'Skill deleted successfully.' });
  } catch (err) {
    return next(err);
  }
});

// ===== PROJECT MANAGEMENT =====
router.get('/projects', async (_req, res, next) => {
  try {
    const projects = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
    return res.json({ projects });
  } catch (err) {
    return next(err);
  }
});

router.post('/projects', async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      year,
      image,
      technologies,
      liveDemoUrl,
      githubUrl,
      featured,
      order,
      enabled,
    } = req.body || {};

    if (!title || !String(title).trim() || !description || !String(description).trim()) {
      return res.status(400).json({ message: 'Project title and description are required.' });
    }
    if (!isSafeUrl(image) || !isSafeUrl(liveDemoUrl) || !isSafeUrl(githubUrl)) {
      return res.status(400).json({ message: 'One or more project URLs are invalid.' });
    }

    const maxOrderDoc = await Project.findOne().sort({ order: -1 }).lean();
    const project = await Project.create({
      title: String(title).trim(),
      description: String(description).trim(),
      category: String(category || 'Full Stack').trim(),
      year: String(year || new Date().getFullYear()).trim(),
      image: String(image || '').trim(),
      technologies: sanitizeStringArray(technologies),
      liveDemoUrl: String(liveDemoUrl || '').trim(),
      githubUrl: String(githubUrl || '').trim(),
      featured: Boolean(featured),
      order: order !== undefined && order !== '' ? Number(order) : (maxOrderDoc?.order || 0) + 1,
      enabled: enabled !== undefined ? Boolean(enabled) : true,
    });

    await logActivity({
      action: 'Added project',
      entity: 'Project',
      details: `${project.title}${project.featured ? ' (Featured)' : ''}`,
      adminEmail: req.admin.email,
    });

    return res.status(201).json({ project, message: 'Project added successfully.' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/projects/reorder', async (req, res, next) => {
  try {
    const { items } = req.body || {};
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: 'Invalid reorder payload.' });
    }
    const ops = items.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { order: Number(item.order) || 0 } },
      },
    }));
    if (ops.length > 0) await Project.bulkWrite(ops);
    await logActivity({
      action: 'Reordered projects',
      entity: 'Project',
      details: `Updated order for ${ops.length} projects`,
      adminEmail: req.admin.email,
    });
    return res.json({ message: 'Project order updated.' });
  } catch (err) {
    return next(err);
  }
});

router.put('/projects/:id', async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    const {
      title,
      description,
      category,
      year,
      image,
      technologies,
      liveDemoUrl,
      githubUrl,
      featured,
      order,
      enabled,
    } = req.body || {};

    if (!isSafeUrl(image) || !isSafeUrl(liveDemoUrl) || !isSafeUrl(githubUrl)) {
      return res.status(400).json({ message: 'One or more project URLs are invalid.' });
    }

    if (title !== undefined) project.title = String(title).trim();
    if (description !== undefined) project.description = String(description).trim();
    if (category !== undefined) project.category = String(category).trim();
    if (year !== undefined) project.year = String(year).trim();
    if (image !== undefined) project.image = String(image).trim();
    if (technologies !== undefined) project.technologies = sanitizeStringArray(technologies);
    if (liveDemoUrl !== undefined) project.liveDemoUrl = String(liveDemoUrl).trim();
    if (githubUrl !== undefined) project.githubUrl = String(githubUrl).trim();
    if (featured !== undefined) project.featured = Boolean(featured);
    if (order !== undefined && order !== '') project.order = Number(order);
    if (enabled !== undefined) project.enabled = Boolean(enabled);

    await project.save();

    await logActivity({
      action: 'Updated project',
      entity: 'Project',
      details: project.title,
      adminEmail: req.admin.email,
    });

    return res.json({ project, message: 'Project updated successfully.' });
  } catch (err) {
    return next(err);
  }
});

router.delete('/projects/:id', async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });

    await logActivity({
      action: 'Deleted project',
      entity: 'Project',
      details: project.title,
      adminEmail: req.admin.email,
    });

    return res.json({ message: 'Project deleted successfully.' });
  } catch (err) {
    return next(err);
  }
});

// ===== SOCIAL MEDIA MANAGEMENT =====
router.get('/socials', async (_req, res, next) => {
  try {
    const socials = await SocialLink.find().sort({ order: 1, createdAt: 1 }).lean();
    return res.json({ socials });
  } catch (err) {
    return next(err);
  }
});

router.post('/socials', async (req, res, next) => {
  try {
    const { platform, icon, url, order, enabled } = req.body || {};
    if (!platform || !String(platform).trim() || !url || !String(url).trim()) {
      return res.status(400).json({ message: 'Platform name and profile URL are required.' });
    }
    if (!isSafeUrl(url, { allowMailtoTel: true })) {
      return res.status(400).json({ message: 'Please enter a valid HTTP(S), mailto:, or tel: URL.' });
    }
    if (icon && icon.includes('/') && !isSafeUrl(icon)) {
      return res.status(400).json({ message: 'Icon URL must be valid.' });
    }

    const maxOrderDoc = await SocialLink.findOne().sort({ order: -1 }).lean();
    const social = await SocialLink.create({
      platform: String(platform).trim(),
      icon: String(icon || 'globe').trim(),
      url: String(url).trim(),
      order: order !== undefined && order !== '' ? Number(order) : (maxOrderDoc?.order || 0) + 1,
      enabled: enabled !== undefined ? Boolean(enabled) : true,
    });

    await logActivity({
      action: 'Added social link',
      entity: 'SocialLink',
      details: social.platform,
      adminEmail: req.admin.email,
    });

    return res.status(201).json({ social, message: 'Social link added successfully.' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/socials/reorder', async (req, res, next) => {
  try {
    const { items } = req.body || {};
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: 'Invalid reorder payload.' });
    }
    const ops = items.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { order: Number(item.order) || 0 } },
      },
    }));
    if (ops.length > 0) await SocialLink.bulkWrite(ops);
    await logActivity({
      action: 'Reordered social links',
      entity: 'SocialLink',
      details: `Updated order for ${ops.length} links`,
      adminEmail: req.admin.email,
    });
    return res.json({ message: 'Social link order updated.' });
  } catch (err) {
    return next(err);
  }
});

router.put('/socials/:id', async (req, res, next) => {
  try {
    const social = await SocialLink.findById(req.params.id);
    if (!social) return res.status(404).json({ message: 'Social link not found.' });

    const { platform, icon, url, order, enabled } = req.body || {};
    if (url !== undefined && !isSafeUrl(url, { allowMailtoTel: true })) {
      return res.status(400).json({ message: 'Please enter a valid URL.' });
    }
    if (icon && icon.includes('/') && !isSafeUrl(icon)) {
      return res.status(400).json({ message: 'Icon URL must be valid.' });
    }

    if (platform !== undefined) social.platform = String(platform).trim();
    if (icon !== undefined) social.icon = String(icon).trim();
    if (url !== undefined) social.url = String(url).trim();
    if (order !== undefined && order !== '') social.order = Number(order);
    if (enabled !== undefined) social.enabled = Boolean(enabled);

    await social.save();

    await logActivity({
      action: 'Updated social link',
      entity: 'SocialLink',
      details: `${social.platform} (${social.enabled ? 'Enabled' : 'Hidden'})`,
      adminEmail: req.admin.email,
    });

    return res.json({ social, message: 'Social link updated successfully.' });
  } catch (err) {
    return next(err);
  }
});

router.delete('/socials/:id', async (req, res, next) => {
  try {
    const social = await SocialLink.findByIdAndDelete(req.params.id);
    if (!social) return res.status(404).json({ message: 'Social link not found.' });

    await logActivity({
      action: 'Deleted social link',
      entity: 'SocialLink',
      details: social.platform,
      adminEmail: req.admin.email,
    });

    return res.json({ message: 'Social link deleted successfully.' });
  } catch (err) {
    return next(err);
  }
});

// ===== RESUME MANAGEMENT =====
router.get('/resume', async (_req, res, next) => {
  try {
    const profile = await Profile.findOne()
      .select('resumeUrl resumeOriginalName resumeIsLocal resumeUpdatedAt')
      .lean();
    return res.json({ resume: profile || null });
  } catch (err) {
    return next(err);
  }
});

router.post('/resume/upload', (req, res) => {
  uploadResume.single('resume')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'Resume upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a PDF resume file.' });
    }

    try {
      const existing = await Profile.findOne();
      if (existing?.resumeIsLocal && existing?.resumeUrl) {
        const oldFile = path.join(RESUME_DIR, path.basename(existing.resumeUrl));
        if (fs.existsSync(oldFile)) {
          fs.unlink(oldFile, () => {});
        }
      }

      const resumeUrl = `/uploads/resume/${req.file.filename}`;
      const resume = await Profile.findOneAndUpdate(
        {},
        {
          $set: {
            resumeUrl,
            resumeOriginalName: req.file.originalname,
            resumeIsLocal: true,
            resumeUpdatedAt: new Date(),
          },
        },
        { new: true, upsert: true }
      ).select('resumeUrl resumeOriginalName resumeIsLocal resumeUpdatedAt');

      await logActivity({
        action: 'Uploaded resume PDF',
        entity: 'Resume',
        details: req.file.originalname,
        adminEmail: req.admin.email,
      });

      return res.status(201).json({ resume, message: 'Resume uploaded successfully.' });
    } catch (saveErr) {
      return res.status(500).json({ message: saveErr.message || 'Failed to save resume.' });
    }
  });
});

router.put('/resume/link', async (req, res, next) => {
  try {
    const { resumeUrl, resumeOriginalName } = req.body || {};
    if (!resumeUrl || !isSafeUrl(resumeUrl)) {
      return res.status(400).json({ message: 'Please provide a valid HTTP(S) PDF URL.' });
    }

    const existing = await Profile.findOne();
    if (existing?.resumeIsLocal && existing?.resumeUrl && existing.resumeUrl !== resumeUrl) {
      const oldFile = path.join(RESUME_DIR, path.basename(existing.resumeUrl));
      if (fs.existsSync(oldFile)) {
        fs.unlink(oldFile, () => {});
      }
    }

    const resume = await Profile.findOneAndUpdate(
      {},
      {
        $set: {
          resumeUrl: String(resumeUrl).trim(),
          resumeOriginalName: String(resumeOriginalName || 'Resume.pdf').trim(),
          resumeIsLocal: false,
          resumeUpdatedAt: new Date(),
        },
      },
      { new: true, upsert: true }
    ).select('resumeUrl resumeOriginalName resumeIsLocal resumeUpdatedAt');

    await logActivity({
      action: 'Updated resume link',
      entity: 'Resume',
      details: resume.resumeOriginalName,
      adminEmail: req.admin.email,
    });

    return res.json({ resume, message: 'Resume download link updated.' });
  } catch (err) {
    return next(err);
  }
});

// ===== CONTACT MESSAGES MANAGEMENT =====
router.get('/messages', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status === 'unread') filter.isRead = false;
    if (req.query.status === 'read') filter.isRead = true;

    const messages = await ContactMessage.find(filter).sort({ createdAt: -1 }).lean();
    const unreadCount = await ContactMessage.countDocuments({ isRead: false });
    return res.json({ messages, unreadCount });
  } catch (err) {
    return next(err);
  }
});

router.patch('/messages/:id/read', async (req, res, next) => {
  try {
    const isRead = req.body?.isRead !== undefined ? Boolean(req.body.isRead) : true;
    const message = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { $set: { isRead, readAt: isRead ? new Date() : null } },
      { new: true }
    );
    if (!message) return res.status(404).json({ message: 'Message not found.' });

    await logActivity({
      action: isRead ? 'Marked message as read' : 'Marked message as unread',
      entity: 'Message',
      details: `From ${message.name}`,
      adminEmail: req.admin.email,
    });

    return res.json({ messageDoc: message, message: `Message marked as ${isRead ? 'read' : 'unread'}.` });
  } catch (err) {
    return next(err);
  }
});

router.delete('/messages/:id', async (req, res, next) => {
  try {
    const deleted = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Message not found.' });

    await logActivity({
      action: 'Deleted message',
      entity: 'Message',
      details: `From ${deleted.name}`,
      adminEmail: req.admin.email,
    });

    return res.json({ message: 'Message deleted successfully.' });
  } catch (err) {
    return next(err);
  }
});

// ===== WEBSITE SETTINGS =====
router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await WebsiteSettings.findOne().lean();
    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const body = req.body || {};

    if (body.logoImage && !isSafeUrl(body.logoImage)) {
      return res.status(400).json({ message: 'Logo image must be a valid URL or uploaded path.' });
    }

    const themeColors = {};
    const colorKeys = ['background', 'surface', 'sage', 'accent', 'accentDark', 'accentSoft', 'text', 'muted'];
    for (const key of colorKeys) {
      const val = body.themeColors?.[key];
      if (val !== undefined) {
        if (!isValidHexColor(val)) {
          return res.status(400).json({ message: `Invalid hex color for ${key}.` });
        }
        themeColors[key] = val.trim();
      }
    }

    const sanitizeNav = (items) =>
      Array.isArray(items)
        ? items
            .filter((item) => item && item.label && item.href && isSafeUrl(item.href, { allowHash: true }))
            .map((item, idx) => ({
              label: String(item.label).trim(),
              href: String(item.href).trim(),
              enabled: item.enabled !== false,
              order: item.order !== undefined ? Number(item.order) : idx + 1,
            }))
        : undefined;

    const update = {
      siteTitle: String(body.siteTitle || 'Godadhati Vamshi | Full Stack Developer').trim(),
      metaDescription: String(body.metaDescription || '').trim(),
      logoText: String(body.logoText || 'Vamshi').trim(),
      logoImage: String(body.logoImage || '').trim(),
      footerTagline: String(body.footerTagline || '').trim(),
      footerCopyright: String(body.footerCopyright || '').trim(),
    };

    if (Object.keys(themeColors).length > 0) {
      const current = await WebsiteSettings.findOne().lean();
      update.themeColors = { ...(current?.themeColors || {}), ...themeColors };
    }

    const navLinks = sanitizeNav(body.navLinks);
    if (navLinks) update.navLinks = navLinks;

    const footerQuickLinks = sanitizeNav(body.footerQuickLinks);
    if (footerQuickLinks) update.footerQuickLinks = footerQuickLinks;

    const settings = await WebsiteSettings.findOneAndUpdate(
      {},
      { $set: update },
      { new: true, upsert: true }
    );

    await logActivity({
      action: 'Updated website settings',
      entity: 'Settings',
      details: settings.siteTitle,
      adminEmail: req.admin.email,
    });

    return res.json({ settings, message: 'Website settings saved successfully.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
