import { useEffect, useState } from 'react';
import { Save, RotateCcw, Plus, Trash2, Upload, Shield, Loader2 } from 'lucide-react';
import { apiRequest, uploadImageFile, applyThemeColors } from '../../api/client';
import { useToast } from '../../components/Toast';

const DEFAULT_COLORS = {
  background: '#FAFBF9',
  surface: '#FFFFFF',
  sage: '#E9F0EA',
  accent: '#1E5631',
  accentDark: '#163F24',
  accentSoft: '#3D7A52',
  text: '#16211A',
  muted: '#526358',
};

const COLOR_LABELS = [
  { key: 'background', label: 'Page Background' },
  { key: 'surface', label: 'Card Surface' },
  { key: 'sage', label: 'Light Sage Tint' },
  { key: 'accent', label: 'Primary Accent' },
  { key: 'accentDark', label: 'Accent Hover' },
  { key: 'accentSoft', label: 'Soft Accent' },
  { key: 'text', label: 'Heading & Body Text' },
  { key: 'muted', label: 'Muted Text' },
];

export default function SettingsManager() {
  const { showToast } = useToast();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiRequest('/admin/settings', { auth: true });
        const s = res.settings || {};
        setForm({
          siteTitle: s.siteTitle || '',
          metaDescription: s.metaDescription || '',
          logoText: s.logoText || 'Vamshi',
          logoImage: s.logoImage || '',
          themeColors: { ...DEFAULT_COLORS, ...(s.themeColors || {}) },
          navLinks: s.navLinks || [],
          footerTagline: s.footerTagline || '',
          footerCopyright: s.footerCopyright || '',
          footerQuickLinks: s.footerQuickLinks || [],
        });
      } catch (err) {
        showToast(err.message || 'Failed to load settings', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [showToast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/admin/settings', {
        method: 'PUT',
        auth: true,
        body: form,
      });
      applyThemeColors(form.themeColors);
      showToast('Website settings saved and applied.');
    } catch (err) {
      showToast(err.message || 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const res = await uploadImageFile(file);
      setForm((prev) => ({ ...prev, logoImage: res.url }));
      showToast('Logo uploaded.');
    } catch (err) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 8) {
      showToast('New password must be at least 8 characters.', 'error');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPass(true);
    try {
      await apiRequest('/auth/password', {
        method: 'PUT',
        auth: true,
        body: {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Admin password updated.');
    } catch (err) {
      showToast(err.message || 'Could not change password', 'error');
    } finally {
      setSavingPass(false);
    }
  };

  const updateList = (listKey, idx, field, value) => {
    setForm((prev) => {
      const next = [...prev[listKey]];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, [listKey]: next };
    });
  };

  if (loading || !form) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">Website Settings</h1>
            <p className="mt-1 text-sm text-muted">
              Customize branding, SEO title, theme colors, navigation, and footer content.
            </p>
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Settings</span>
          </button>
        </div>

        {/* Branding & SEO */}
        <div className="admin-card space-y-5">
          <h2 className="font-display text-base font-bold text-ink">Branding &amp; SEO</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">Website Title</label>
              <input
                type="text"
                value={form.siteTitle}
                onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">Logo Text</label>
              <input
                type="text"
                value={form.logoText}
                onChange={(e) => setForm({ ...form, logoText: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-ink">Meta Description</label>
              <textarea
                rows={2}
                value={form.metaDescription}
                onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                className="input-field resize-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-ink">Logo Image (optional)</label>
              <div className="flex flex-wrap items-center gap-3">
                {form.logoImage && (
                  <img
                    src={form.logoImage}
                    alt="Logo preview"
                    className="h-10 w-auto rounded-lg border border-ink/10 bg-white p-1"
                  />
                )}
                <input
                  type="text"
                  value={form.logoImage}
                  onChange={(e) => setForm({ ...form, logoImage: e.target.value })}
                  placeholder="Optional logo image URL"
                  className="input-field max-w-sm py-2 text-xs"
                />
                <label className="btn-secondary cursor-pointer px-3 py-2 text-xs">
                  {uploadingLogo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  <span>Upload</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                {form.logoImage && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, logoImage: '' })}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Theme Colors */}
        <div className="admin-card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-ink">Theme Colors</h2>
              <p className="text-xs text-muted">Customize the white, sage, and forest-green palette.</p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...form, themeColors: { ...DEFAULT_COLORS } })}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-3 py-1.5 text-xs font-medium text-muted hover:border-accent/40 hover:text-accent"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Default Palette
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COLOR_LABELS.map(({ key, label }) => (
              <div key={key} className="rounded-xl border border-ink/[0.07] bg-bg p-3">
                <label className="block text-[11px] font-semibold text-muted">{label}</label>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="color"
                    value={form.themeColors[key]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        themeColors: { ...form.themeColors, [key]: e.target.value },
                      })
                    }
                    className="h-8 w-10 cursor-pointer rounded border border-ink/10 bg-transparent"
                  />
                  <input
                    type="text"
                    value={form.themeColors[key]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        themeColors: { ...form.themeColors, [key]: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-ink/10 bg-surface px-2 py-1 font-mono text-xs text-ink"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Links */}
        <div className="admin-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-ink">Header Navigation</h2>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  navLinks: [
                    ...prev.navLinks,
                    { label: 'New Link', href: '#home', enabled: true, order: prev.navLinks.length + 1 },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 rounded-full bg-sage px-3 py-1.5 text-xs font-semibold text-accent hover:bg-accent hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Link
            </button>
          </div>
          <div className="space-y-2.5">
            {form.navLinks.map((link, idx) => (
              <div key={idx} className="grid items-center gap-2.5 sm:grid-cols-12">
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => updateList('navLinks', idx, 'label', e.target.value)}
                  className="input-field py-2 text-xs sm:col-span-4"
                  placeholder="Label"
                />
                <input
                  type="text"
                  value={link.href}
                  onChange={(e) => updateList('navLinks', idx, 'href', e.target.value)}
                  className="input-field py-2 text-xs sm:col-span-5"
                  placeholder="#section or https://..."
                />
                <label className="flex items-center gap-1.5 text-xs text-ink sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={link.enabled !== false}
                    onChange={(e) => updateList('navLinks', idx, 'enabled', e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#1E5631]"
                  />
                  <span>Visible</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      navLinks: prev.navLinks.filter((_, i) => i !== idx),
                    }))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600 sm:col-span-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Settings */}
        <div className="admin-card space-y-5">
          <h2 className="font-display text-base font-bold text-ink">Footer Content</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">Footer Tagline</label>
              <input
                type="text"
                value={form.footerTagline}
                onChange={(e) => setForm({ ...form, footerTagline: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">Copyright Text</label>
              <input
                type="text"
                value={form.footerCopyright}
                onChange={(e) => setForm({ ...form, footerCopyright: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Footer Quick Links
            </h3>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  footerQuickLinks: [
                    ...prev.footerQuickLinks,
                    { label: 'Link', href: '#home', enabled: true, order: prev.footerQuickLinks.length + 1 },
                  ],
                }))
              }
              className="text-xs font-semibold text-accent hover:underline"
            >
              + Add Quick Link
            </button>
          </div>
          <div className="space-y-2.5">
            {form.footerQuickLinks.map((link, idx) => (
              <div key={idx} className="grid items-center gap-2.5 sm:grid-cols-12">
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => updateList('footerQuickLinks', idx, 'label', e.target.value)}
                  className="input-field py-2 text-xs sm:col-span-4"
                />
                <input
                  type="text"
                  value={link.href}
                  onChange={(e) => updateList('footerQuickLinks', idx, 'href', e.target.value)}
                  className="input-field py-2 text-xs sm:col-span-5"
                />
                <label className="flex items-center gap-1.5 text-xs text-ink sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={link.enabled !== false}
                    onChange={(e) => updateList('footerQuickLinks', idx, 'enabled', e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#1E5631]"
                  />
                  <span>Visible</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      footerQuickLinks: prev.footerQuickLinks.filter((_, i) => i !== idx),
                    }))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600 sm:col-span-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </form>

      {/* Admin Security */}
      <form onSubmit={handlePasswordChange} className="admin-card space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-accent" />
          <h2 className="font-display text-base font-bold text-ink">Admin Password Security</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="password"
            placeholder="Current password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="input-field"
            required
          />
          <input
            type="password"
            placeholder="New password (min 8 chars)"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className="input-field"
            required
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={passwords.confirmPassword}
            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
            className="input-field"
            required
          />
        </div>
        <button type="submit" disabled={savingPass} className="btn-secondary py-2.5 text-xs">
          {savingPass && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Update Password</span>
        </button>
      </form>
    </div>
  );
}
