import { useEffect, useState } from 'react';
import { Save, Upload, Plus, Trash2, Loader2 } from 'lucide-react';
import { apiRequest, uploadImageFile } from '../../api/client';
import { useToast } from '../../components/Toast';

export default function ProfileManager() {
  const { showToast } = useToast();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiRequest('/admin/profile', { auth: true });
        const p = res.profile || {};
        setForm({
          name: p.name || '',
          title: p.title || '',
          tagline: p.tagline || '',
          shortIntro: p.shortIntro || '',
          aboutParagraphsText: (p.aboutParagraphs || []).join('\n\n'),
          education: p.education || '',
          educationBadgeTop: p.educationBadge?.top || 'CSE',
          educationBadgeBottom: p.educationBadge?.bottom || 'Student',
          location: p.location || '',
          email: p.email || '',
          phone: p.phone || '',
          availabilityText: p.availabilityText || 'Open for opportunities',
          isAvailable: Boolean(p.isAvailable),
          profileImage: p.profileImage || '',
          stats: p.stats || [],
          aboutHighlights: p.aboutHighlights || [],
        });
      } catch (err) {
        showToast(err.message || 'Failed to load profile', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [showToast]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImageFile(file);
      setForm((prev) => ({ ...prev, profileImage: res.url }));
      showToast('Profile image uploaded.');
    } catch (err) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/admin/profile', {
        method: 'PUT',
        auth: true,
        body: {
          name: form.name,
          title: form.title,
          tagline: form.tagline,
          shortIntro: form.shortIntro,
          aboutParagraphs: form.aboutParagraphsText,
          education: form.education,
          educationBadge: {
            top: form.educationBadgeTop,
            bottom: form.educationBadgeBottom,
          },
          location: form.location,
          email: form.email,
          phone: form.phone,
          availabilityText: form.availabilityText,
          isAvailable: form.isAvailable,
          profileImage: form.profileImage,
          stats: form.stats,
          aboutHighlights: form.aboutHighlights,
        },
      });
      showToast('Profile updated and live on your portfolio.');
    } catch (err) {
      showToast(err.message || 'Could not save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Profile Management</h1>
          <p className="mt-1 text-sm text-muted">
            Changes update your Home and About sections automatically.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      {/* Identity */}
      <div className="admin-card space-y-5">
        <h2 className="font-display text-base font-bold text-ink">Identity & Introduction</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Professional Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink">
            Hero Short Introduction
          </label>
          <textarea
            rows={3}
            value={form.shortIntro}
            onChange={(e) => setForm({ ...form, shortIntro: e.target.value })}
            className="input-field resize-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink">
            About Paragraphs (separate paragraphs with a blank line)
          </label>
          <textarea
            rows={5}
            value={form.aboutParagraphsText}
            onChange={(e) => setForm({ ...form, aboutParagraphsText: e.target.value })}
            className="input-field resize-y"
          />
        </div>
      </div>

      {/* Contact & Education */}
      <div className="admin-card space-y-5">
        <h2 className="font-display text-base font-bold text-ink">Education, Contact & Availability</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Education</label>
            <input
              type="text"
              value={form.education}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Badge Top Text</label>
            <input
              type="text"
              value={form.educationBadgeTop}
              onChange={(e) => setForm({ ...form, educationBadgeTop: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Badge Subtitle</label>
            <input
              type="text"
              value={form.educationBadgeBottom}
              onChange={(e) => setForm({ ...form, educationBadgeBottom: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl bg-sage/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-3 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
              className="h-4 w-4 accent-[#1E5631]"
            />
            <span>Available for opportunities</span>
          </label>
          <input
            type="text"
            value={form.availabilityText}
            onChange={(e) => setForm({ ...form, availabilityText: e.target.value })}
            placeholder="Availability label"
            className="input-field sm:max-w-xs"
          />
        </div>
      </div>

      {/* Profile Photo */}
      <div className="admin-card space-y-4">
        <h2 className="font-display text-base font-bold text-ink">Profile Photo</h2>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-ink/10 bg-sage/60">
            {form.profileImage ? (
              <img
                src={form.profileImage}
                alt="Profile preview"
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-muted">
                No image
              </div>
            )}
          </div>
          <div className="flex-1 space-y-3">
            <input
              type="text"
              value={form.profileImage}
              onChange={(e) => setForm({ ...form, profileImage: e.target.value })}
              placeholder="Image URL or upload a file below"
              className="input-field"
            />
            <label className="btn-secondary cursor-pointer py-2 text-xs">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>
        </div>
      </div>

      {/* Dynamic Hero Stats */}
      <div className="admin-card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-ink">Hero Statistics</h2>
            <p className="text-xs text-muted">Bind stats to live database counts or use a custom value.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                stats: [...prev.stats, { label: '', value: '', dynamicKey: 'none' }],
              }))
            }
            className="inline-flex items-center gap-1 rounded-full bg-sage px-3 py-1.5 text-xs font-semibold text-accent hover:bg-accent hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Stat
          </button>
        </div>

        <div className="space-y-3">
          {form.stats.map((stat, idx) => (
            <div key={idx} className="grid items-center gap-3 sm:grid-cols-12">
              <input
                type="text"
                placeholder="Label (e.g. Projects Built)"
                value={stat.label}
                onChange={(e) => {
                  const next = [...form.stats];
                  next[idx] = { ...stat, label: e.target.value };
                  setForm({ ...form, stats: next });
                }}
                className="input-field sm:col-span-4"
              />
              <select
                value={stat.dynamicKey || 'none'}
                onChange={(e) => {
                  const next = [...form.stats];
                  next[idx] = { ...stat, dynamicKey: e.target.value };
                  setForm({ ...form, stats: next });
                }}
                className="input-field sm:col-span-4"
              >
                <option value="projects">Live Project Count</option>
                <option value="skills">Live Skill Count</option>
                <option value="categories">Live Skill Domain Count</option>
                <option value="featured">Featured Projects Count</option>
                <option value="none">Custom Value</option>
              </select>
              <input
                type="text"
                placeholder="Custom value"
                disabled={stat.dynamicKey !== 'none'}
                value={stat.value}
                onChange={(e) => {
                  const next = [...form.stats];
                  next[idx] = { ...stat, value: e.target.value };
                  setForm({ ...form, stats: next });
                }}
                className="input-field disabled:opacity-50 sm:col-span-3"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    stats: prev.stats.filter((_, i) => i !== idx),
                  }))
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl text-muted hover:bg-red-50 hover:text-red-600 sm:col-span-1"
                aria-label="Remove stat"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
