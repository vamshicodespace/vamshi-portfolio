const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

const isValidEmail = (email) => typeof email === 'string' && EMAIL_REGEX.test(email.trim());

const isSafeUrl = (value, { allowMailtoTel = false, allowRelative = true, allowHash = false } = {}) => {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (allowHash && trimmed.startsWith('#')) return true;
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    const allowed = ['http:', 'https:'];
    if (allowMailtoTel) allowed.push('mailto:', 'tel:');
    return allowed.includes(parsed.protocol);
  } catch {
    return false;
  }
};

const isValidHexColor = (value) => typeof value === 'string' && HEX_COLOR_REGEX.test(value.trim());

const sanitizeStringArray = (input) => {
  if (Array.isArray(input)) {
    return input.map((item) => String(item || '').trim()).filter(Boolean);
  }
  if (typeof input === 'string') {
    return input
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

module.exports = {
  isValidEmail,
  isSafeUrl,
  isValidHexColor,
  sanitizeStringArray,
};
