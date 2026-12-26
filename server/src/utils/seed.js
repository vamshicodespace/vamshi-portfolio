require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const Profile = require('../models/Profile');
const Skill = require('../models/Skill');
const Project = require('../models/Project');
const SocialLink = require('../models/SocialLink');
const WebsiteSettings = require('../models/WebsiteSettings');

const DEFAULT_PROFILE = {
  name: 'Godadhati Vamshi',
  title: 'Full Stack Developer',
  tagline: 'Building Modern Digital Experiences Through Code.',
  shortIntro:
    'Passionate Full Stack Developer crafting modern, scalable web applications with clean UI/UX. I transform ideas into reliable digital experiences using thoughtful engineering and modern web technologies.',
  aboutParagraphs: [
    "I'm a passionate Full Stack Developer and Computer Science Engineering student dedicated to building scalable, modern, and user-focused web applications. I enjoy creating high-performance digital experiences with clean code, responsive design, and thoughtful UI/UX.",
    'Constantly exploring new technologies, I strive to develop impactful applications that solve real-world problems and deliver seamless user experiences.',
  ],
  education: 'Computer Science Engineering Student',
  educationBadge: { top: 'CSE', bottom: 'Student' },
  location: 'Gujarat, India',
  email: 'godadhatishankar@gmail.com',
  phone: '+91 91821 67997',
  availabilityText: 'Open for opportunities',
  isAvailable: true,
  profileImage:
    "https://my-ott-movie-storage-123.s3.ap-south-1.amazonaws.com/Vamshi's+Details/Vamshi+photos/maaa.png",
  resumeUrl:
    "https://my-ott-movie-storage-123.s3.ap-south-1.amazonaws.com/Vamshi's+Details/Vamshi's+Resume/Godadhati_Vamshi_Resume.pdf",
  resumeOriginalName: 'Godadhati_Vamshi_Resume.pdf',
  resumeIsLocal: false,
  resumeUpdatedAt: new Date('2026-05-13'),
  roles: ['Full Stack Developer', 'MERN Stack Developer', 'React Developer', 'UI/UX Enthusiast'],
  stats: [
    { label: 'Projects Built', value: '', dynamicKey: 'projects' },
    { label: 'Core Technologies', value: '', dynamicKey: 'skills' },
    { label: 'Skill Domains', value: '', dynamicKey: 'categories' },
  ],
  aboutHighlights: [
    { title: 'Frontend', description: 'React.js, Tailwind CSS, HTML5, CSS3', icon: 'layout' },
    { title: 'Backend', description: 'Node.js, Express.js, REST APIs, MongoDB', icon: 'server' },
    { title: 'Cloud', description: 'AWS EC2, AWS S3, Deployment', icon: 'cloud' },
  ],
};

const DEFAULT_SKILLS = [
  { name: 'React.js', category: 'Frontend', icon: 'react', description: 'Modern Frontend Framework', proficiency: 85, order: 1, enabled: true },
  { name: 'HTML5', category: 'Frontend', icon: 'html5', description: 'Semantic Web Structure', proficiency: 95, order: 2, enabled: true },
  { name: 'CSS3', category: 'Frontend', icon: 'css3', description: 'Responsive UI Design', proficiency: 90, order: 3, enabled: true },
  { name: 'Node.js', category: 'Backend', icon: 'nodejs', description: 'Scalable Backend APIs', proficiency: 80, order: 4, enabled: true },
  { name: 'Express.js', category: 'Backend', icon: 'express', description: 'RESTful API Architecture', proficiency: 78, order: 5, enabled: true },
  { name: 'JavaScript', category: 'Programming Languages', icon: 'javascript', description: 'Interactive Web Applications', proficiency: 88, order: 6, enabled: true },
  { name: 'Java', category: 'Programming Languages', icon: 'java', description: 'Object Oriented Programming', proficiency: 80, order: 7, enabled: true },
  { name: 'Python', category: 'Programming Languages', icon: 'python', description: 'Backend & AI Development', proficiency: 75, order: 8, enabled: true },
  { name: 'MongoDB', category: 'Database', icon: 'mongodb', description: 'NoSQL Document Database', proficiency: 78, order: 9, enabled: true },
  { name: 'GitHub', category: 'Tools', icon: 'github', description: 'Version Control & CI/CD', proficiency: 85, order: 10, enabled: true },
  { name: 'AWS', category: 'Tools', icon: 'cloud', description: 'Cloud Hosting (EC2 & S3)', proficiency: 72, order: 11, enabled: true },
];

const DEFAULT_PROJECTS = [
  {
    title: 'OTT Streaming Website',
    description:
      'A full-stack free OTT streaming platform built with React.js, Node.js, Express.js, REST APIs, and responsive UI for a smooth viewing experience.',
    category: 'MERN Stack',
    year: '2024',
    image:
      "https://my-ott-movie-storage-123.s3.ap-south-1.amazonaws.com/Vamshi's+Details/Vamshi+photos/vbomma+img.png",
    technologies: ['React', 'Node.js', 'Express', 'MongoDB'],
    liveDemoUrl: 'https://vbomma.online',
    githubUrl: '',
    featured: true,
    order: 1,
    enabled: true,
  },
  {
    title: 'Morph Detection System',
    description:
      'A machine learning and image processing–based solution to detect facial morphing attacks for fraud detection and identity verification, built as part of a 5-member team.',
    category: 'AI / ML',
    year: '2024',
    image:
      "https://my-ott-movie-storage-123.s3.ap-south-1.amazonaws.com/Vamshi's+Details/Vamshi+photos/Morpth+detector+img.png",
    technologies: ['Python', 'OpenCV', 'ML', 'Flask'],
    liveDemoUrl: '',
    githubUrl: '',
    featured: true,
    order: 2,
    enabled: true,
  },
];

const DEFAULT_SOCIALS = [
  { platform: 'GitHub', icon: 'github', url: 'https://github.com/vamshicodespace', order: 1, enabled: true },
  { platform: 'LinkedIn', icon: 'linkedin', url: 'https://linkedin.com/in/godadhati-vamshi', order: 2, enabled: true },
  { platform: 'Instagram', icon: 'instagram', url: 'https://instagram.com/thisischintu_', order: 3, enabled: true },
];

const DEFAULT_SETTINGS = {
  siteTitle: 'Godadhati Vamshi | Full Stack Developer',
  metaDescription:
    'Portfolio of Godadhati Vamshi — Full Stack Developer and Computer Science Engineering Student in Gujarat, India. Building modern digital experiences through code.',
  logoText: 'Vamshi',
  logoImage: '',
  themeColors: {
    background: '#FAFBF9',
    surface: '#FFFFFF',
    sage: '#E9F0EA',
    accent: '#1E5631',
    accentDark: '#163F24',
    accentSoft: '#3D7A52',
    text: '#16211A',
    muted: '#526358',
  },
  navLinks: [
    { label: 'Home', href: '#home', enabled: true, order: 1 },
    { label: 'About', href: '#about', enabled: true, order: 2 },
    { label: 'Skills', href: '#skills', enabled: true, order: 3 },
    { label: 'Projects', href: '#projects', enabled: true, order: 4 },
    { label: 'Contact', href: '#contact', enabled: true, order: 5 },
  ],
  footerTagline: 'Building Modern Digital Experiences Through Code.',
  footerCopyright: '© 2026 Godadhati Vamshi. All rights reserved.',
  footerQuickLinks: [
    { label: 'Home', href: '#home', enabled: true, order: 1 },
    { label: 'About', href: '#about', enabled: true, order: 2 },
    { label: 'Skills', href: '#skills', enabled: true, order: 3 },
    { label: 'Projects', href: '#projects', enabled: true, order: 4 },
    { label: 'Contact', href: '#contact', enabled: true, order: 5 },
  ],
};

const seedDatabase = async () => {
  await connectDB();

  const adminEmail = (process.env.ADMIN_EMAIL || 'godadhatishankar@gmail.com').toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe@2026';
  const adminName = process.env.ADMIN_NAME || 'Godadhati Vamshi';

  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await Admin.hashPassword(adminPassword);
    await Admin.create({ name: adminName, email: adminEmail, passwordHash, role: 'admin' });
    console.log(`Seeded admin account: ${adminEmail}`);
  } else {
    console.log(`Admin account already exists: ${adminEmail}`);
  }

  if ((await Profile.countDocuments()) === 0) {
    await Profile.create(DEFAULT_PROFILE);
    console.log('Seeded profile document.');
  } else {
    console.log('Profile already exists — skipped.');
  }

  if ((await Skill.countDocuments()) === 0) {
    await Skill.insertMany(DEFAULT_SKILLS);
    console.log(`Seeded ${DEFAULT_SKILLS.length} skills.`);
  } else {
    console.log('Skills already exist — skipped.');
  }

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany(DEFAULT_PROJECTS);
    console.log(`Seeded ${DEFAULT_PROJECTS.length} projects.`);
  } else {
    console.log('Projects already exist — skipped.');
  }

  if ((await SocialLink.countDocuments()) === 0) {
    await SocialLink.insertMany(DEFAULT_SOCIALS);
    console.log(`Seeded ${DEFAULT_SOCIALS.length} social links.`);
  } else {
    console.log('Social links already exist — skipped.');
  }

  if ((await WebsiteSettings.countDocuments()) === 0) {
    await WebsiteSettings.create(DEFAULT_SETTINGS);
    console.log('Seeded website settings.');
  } else {
    console.log('Website settings already exist — skipped.');
  }

  await mongoose.disconnect();
  console.log('Seed complete.');
};

seedDatabase().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
