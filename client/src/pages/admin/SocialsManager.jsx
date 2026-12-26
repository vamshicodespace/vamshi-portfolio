import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Upload,
  X,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { apiRequest, uploadImageFile } from '../../api/client';
import { useToast } from '../../components/Toast';
import { DynamicIcon, SOCIAL_ICON_OPTIONS } from '../../utils/icons';

const PLATFORM_PRESETS = [
  { platform: 'GitHub', icon: 'github', placeholder: 'https://github.com/username' },
  { platform: 'LinkedIn', icon: 'linkedin', placeholder: 'https://linkedin.com/in/username' },
  { platform: 'Instagram', icon: 'instagram', placeholder: 'https://instagram.com/username' },
  { platform: 'YouTube', icon: 'youtube', placeholder: 'https://youtube.com/@channel' },
  { platform: 'X', icon: 'x', placeholder: 'https://x.com/username' },
];

const EMPTY_SOCIAL = { platform: '', icon: 'globe', url: '', enabled: true };

export default function SocialsManager() {
  const { showToast } = useToast();
  const [socials, setSocials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SOCIAL);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadSocials = async () => {
    try {
      const res = await apiRequest('/admin/socials', { auth: true });
      setSocials(res.socials || []);
    } catch (err) {
      showToast(err.message || 'Failed to load social links', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSocials();
  }, []);

  const openCreate = (preset) => {
    setEditingId(null);
    setForm(
      preset
        ? { platform: preset.platform, icon: preset.icon, url: '', enabled: true }
        : EMPTY_SOCIAL
    );
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      platform: item.platform,
      icon: item.icon || 'globe',
      url: item.url,
      enabled: item.enabled !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/admin/socials/${editingId}`, {
          method: 'PUT',
          auth: true,
          body: form,
        });
        showToast('Social link updated.');
      } else {
        await apiRequest('/admin/socials', {
          method: 'POST',
          auth: true,
          body: form,
        });
        showToast('Social link added.');
      }
      setModalOpen(false);
      await loadSocials();
    } catch (err) {
      showToast(err.message || 'Failed to save link', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = async (item) => {
    try {
      await apiRequest(`/admin/socials/${item._id}`, {
        method: 'PUT',
        auth: true,
        body: { enabled: !item.enabled },
      });
      await loadSocials();
      showToast(item.enabled ? 'Social link hidden.' : 'Social link enabled.');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  const moveItem = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= socials.length) return;
    const next = [...socials];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSocials(next);
    try {
      await apiRequest('/admin/socials/reorder', {
        method: 'PATCH',
        auth: true,
        body: { items: next.map((s, i) => ({ id: s._id, order: i + 1 })) },
      });
      showToast('Social order updated.');
    } catch (err) {
      showToast(err.message || 'Reorder failed', 'error');
      await loadSocials();
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.platform}" link?`)) return;
    try {
      await apiRequest(`/admin/socials/${item._id}`, { method: 'DELETE', auth: true });
      showToast('Social link deleted.');
      await loadSocials();
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  const handleIconUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImageFile(file);
      setForm((prev) => ({ ...prev, icon: res.url }));
      showToast('Icon uploaded.');
    } catch (err) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Social Media Links</h1>
          <p className="mt-1 text-sm text-muted">
            Manage GitHub, LinkedIn, Instagram, YouTube, X, or any custom platform.
          </p>
        </div>
        <button type="button" onClick={() => openCreate(null)} className="btn-primary">
          <Plus className="h-4 w-4" />
          <span>Add Platform</span>
        </button>
      </div>

      {/* Quick presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-muted">Quick add:</span>
        {PLATFORM_PRESETS.map((preset) => (
          <button
            key={preset.platform}
            type="button"
            onClick={() => openCreate(preset)}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-surface px-3 py-1.5 text-xs font-medium text-ink transition hover:border-accent/40 hover:bg-sage/60 hover:text-accent"
          >
            <DynamicIcon name={preset.icon} className="h-3.5 w-3.5" alt={preset.platform} />
            <span>{preset.platform}</span>
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {socials.map((item, idx) => (
          <div
            key={item._id}
            className={`admin-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between ${
              item.enabled ? '' : 'opacity-60'
            }`}
          >
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage text-accent">
                <DynamicIcon name={item.icon} className="h-4 w-4" alt={item.platform} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-ink">{item.platform}</p>
                  {!item.enabled && (
                    <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[10px] text-muted">
                      Hidden
                    </span>
                  )}
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-xs text-muted hover:text-accent"
                >
                  <span className="truncate">{item.url}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>
            </div>

            <div className="flex items-center gap-1 self-end sm:self-center">
              <button
                type="button"
                onClick={() => moveItem(idx, -1)}
                disabled={idx === 0}
                className="rounded-lg p-2 text-muted hover:bg-sage disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveItem(idx, 1)}
                disabled={idx === socials.length - 1}
                className="rounded-lg p-2 text-muted hover:bg-sage disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => toggleEnabled(item)}
                className="rounded-lg p-2 text-muted hover:bg-sage hover:text-accent"
              >
                {item.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="rounded-lg p-2 text-muted hover:bg-sage hover:text-accent"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-3xl border border-ink/10 bg-surface p-6 shadow-card"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">
                {editingId ? 'Edit Social Link' : 'Add Social Link'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-muted hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Platform Name</label>
                <input
                  type="text"
                  value={form.platform}
                  onChange={(e) => setForm({ ...form, platform: e.target.value })}
                  placeholder="e.g. YouTube"
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Profile URL</label>
                <input
                  type="text"
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  placeholder="https://..."
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold text-ink">Icon</label>
                <div className="grid grid-cols-5 gap-2">
                  {SOCIAL_ICON_OPTIONS.map(({ key, label, Icon }) => (
                    <button
                      key={key}
                      type="button"
                      title={label}
                      onClick={() => setForm({ ...form, icon: key })}
                      className={`flex h-10 items-center justify-center rounded-xl border transition ${
                        form.icon === key
                          ? 'border-accent bg-accent text-white'
                          : 'border-ink/10 bg-bg text-muted hover:border-accent/40'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    placeholder="Or custom icon URL"
                    className="input-field py-2 text-xs"
                  />
                  <label className="btn-secondary shrink-0 cursor-pointer px-3 py-2 text-xs">
                    {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                    <span>Upload</span>
                    <input type="file" accept="image/*" onChange={handleIconUpload} className="hidden" />
                  </label>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                  className="h-4 w-4 accent-[#1E5631]"
                />
                <span>Enabled on public portfolio</span>
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary py-2.5">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary py-2.5">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Save</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
