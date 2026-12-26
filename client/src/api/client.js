const TOKEN_KEY = 'vamshi_portfolio_admin_token';

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
};

export const clearToken = () => setToken('');

export async function apiRequest(path, { method = 'GET', body, auth = false, isFormData = false } = {}) {
  const headers = {};
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export async function uploadImageFile(file) {
  const formData = new FormData();
  formData.append('image', file);
  return apiRequest('/admin/upload/image', {
    method: 'POST',
    body: formData,
    auth: true,
    isFormData: true,
  });
}

function hexToRgbChannels(hex) {
  if (typeof hex !== 'string') return null;
  const cleaned = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function applyThemeColors(colors) {
  if (!colors || typeof colors !== 'object') return;
  const root = document.documentElement;
  const map = {
    background: '--color-bg',
    surface: '--color-surface',
    sage: '--color-sage',
    accent: '--color-accent',
    accentDark: '--color-accent-dark',
    accentSoft: '--color-accent-soft',
    text: '--color-text',
    muted: '--color-muted',
  };
  Object.entries(map).forEach(([key, cssVar]) => {
    if (colors[key]) {
      root.style.setProperty(cssVar, colors[key]);
      const rgb = hexToRgbChannels(colors[key]);
      if (rgb) {
        root.style.setProperty(`${cssVar}-rgb`, rgb);
      }
    }
  });
}
