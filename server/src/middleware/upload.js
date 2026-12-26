const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');

const IMAGES_DIR = path.join(__dirname, '..', '..', 'uploads', 'images');
const RESUME_DIR = path.join(__dirname, '..', '..', 'uploads', 'resume');

fs.mkdirSync(IMAGES_DIR, { recursive: true });
fs.mkdirSync(RESUME_DIR, { recursive: true });

const ALLOWED_IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

const imageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, IMAGES_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_IMAGE_EXT.has(ext) ? ext : '.png';
    cb(null, `${Date.now()}-${crypto.randomUUID()}${safeExt}`);
  },
});

const uploadImage = multer({
  storage: imageStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_IMAGE_EXT.has(ext) || !ALLOWED_IMAGE_MIME.has(file.mimetype)) {
      return cb(new Error('Only PNG, JPG, JPEG, WebP, and GIF images are allowed.'));
    }
    return cb(null, true);
  },
});

const resumeStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, RESUME_DIR),
  filename: (_req, _file, cb) => {
    cb(null, `resume-${Date.now()}-${crypto.randomUUID()}.pdf`);
  },
});

const uploadResume = multer({
  storage: resumeStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.pdf' || file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are allowed for the resume.'));
    }
    return cb(null, true);
  },
});

module.exports = {
  uploadImage,
  uploadResume,
  IMAGES_DIR,
  RESUME_DIR,
};
