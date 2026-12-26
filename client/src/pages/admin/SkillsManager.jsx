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
} from 'lucide-react';
import { apiRequest, uploadImageFile } from '../../api/client';
import { useToast } from '../../components/Toast';
import { DynamicIcon, SKILL_ICON_OPTIONS } from '../../utils/icons';

const EMPTY_SKILL = {
  name: '',
  category: 'Frontend',
  icon: 'react',
  description: '',
  proficiency: 80,
  enabled: true,
};

export default function SkillsManager() {
  const { showToast } = useToast();
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([
    'Frontend',
    'Backend',
    'Programming Languages',
    'Database',
    'Tools',
  ]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SKILL);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadSkills = async () => {
    try {
      const res = await apiRequest('/admin/skills', { auth: true });
      setSkills(res.skills || []);
      if (res.categories?.length) setCategories(res.categories);
    } catch (err) {
      showToast(err.message || 'Failed to load skills', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_SKILL);
    setModalOpen(true);
  };

  const openEdit = (skill) => {
    setEditingId(skill._id);
    setForm({
      name: skill.name,
      category: skill.category,
      icon: skill.icon || 'code',
      description: skill.description || '',
      proficiency: skill.proficiency ?? 80,
      enabled: skill.enabled !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Please enter a skill name.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/admin/skills/${editingId}`, {
          method: 'PUT',
          auth: true,
          body: form,
        });
        showToast('Skill updated.');
      } else {
        await apiRequest('/admin/skills', {
          method: 'POST',
          auth: true,
          body: form,
        });
        showToast('Skill added.');
      }
      setModalOpen(false);
      await loadSkills();
    } catch (err) {
      showToast(err.message || 'Failed to save skill', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (skill) => {
    if (!window.confirm(`Delete "${skill.name}"?`)) return;
    try {
      await apiRequest(`/admin/skills/${skill._id}`, { method: 'DELETE', auth: true });
      showToast('Skill deleted.');
      await loadSkills();
    } catch (err) {
      showToast(err.message || 'Failed to delete skill', 'error');
    }
  };

  const toggleEnabled = async (skill) => {
    try {
      await apiRequest(`/admin/skills/${skill._id}`, {
        method: 'PUT',
        auth: true,
        body: { enabled: !skill.enabled },
      });
      await loadSkills();
      showToast(skill.enabled ? 'Skill hidden from portfolio.' : 'Skill enabled on portfolio.');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  const moveSkill = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= skills.length) return;
    const next = [...skills];
    [next[index], next[target]] = [next[target], next[index]];
    const items = next.map((s, i) => ({ id: s._id, order: i + 1 }));
    setSkills(next);
    try {
      await apiRequest('/admin/skills/reorder', {
        method: 'PATCH',
        auth: true,
        body: { items },
      });
      showToast('Skill order updated.');
    } catch (err) {
      showToast(err.message || 'Reorder failed', 'error');
      await loadSkills();
    }
  };

  const handleIconUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImageFile(file);
      setForm((prev) => ({ ...prev, icon: res.url }));
      showToast('Custom icon uploaded.');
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
          <h1 className="font-display text-2xl font-bold text-ink">Skills Management</h1>
          <p className="mt-1 text-sm text-muted">
            Organize skills by category, customize icons, toggle visibility, and reorder.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {skills.length === 0 ? (
        <div className="admin-card py-12 text-center text-sm text-muted">
          No skills yet. Click &ldquo;Add Skill&rdquo; to create your first one.
        </div>
      ) : (
        <div className="grid gap-3">
          {skills.map((skill, idx) => (
            <div
              key={skill._id}
              className={`admin-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between ${
                skill.enabled ? '' : 'opacity-60'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage text-accent">
                  <DynamicIcon name={skill.icon} className="h-5 w-5" alt={skill.name} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-ink">{skill.name}</h3>
                    <span className="rounded-full bg-sage px-2.5 py-0.5 font-mono text-[10px] font-medium text-accent">
                      {skill.category}
                    </span>
                    {!skill.enabled && (
                      <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[10px] font-medium text-muted">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted">{skill.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => moveSkill(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg p-2 text-muted hover:bg-sage hover:text-ink disabled:opacity-30"
                  aria-label="Move up"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSkill(idx, 1)}
                  disabled={idx === skills.length - 1}
                  className="rounded-lg p-2 text-muted hover:bg-sage hover:text-ink disabled:opacity-30"
                  aria-label="Move down"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleEnabled(skill)}
                  className="rounded-lg p-2 text-muted hover:bg-sage hover:text-accent"
                  title={skill.enabled ? 'Hide skill' : 'Show skill'}
                  aria-label={skill.enabled ? 'Hide skill' : 'Show skill'}
                >
                  {skill.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(skill)}
                  className="rounded-lg p-2 text-muted hover:bg-sage hover:text-accent"
                  aria-label="Edit skill"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(skill)}
                  className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete skill"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-ink/10 bg-surface p-6 shadow-card"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">
                {editingId ? 'Edit Skill' : 'Add Skill'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-muted hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">Skill Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. TypeScript"
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Description</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short description of how you use this skill"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Proficiency: {form.proficiency}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={form.proficiency}
                  onChange={(e) => setForm({ ...form, proficiency: Number(e.target.value) })}
                  className="w-full accent-[#1E5631]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-ink">Icon</label>
                <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
                  {SKILL_ICON_OPTIONS.map(({ key, label, Icon }) => {
                    const active = form.icon === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setForm({ ...form, icon: key })}
                        title={label}
                        className={`flex h-10 items-center justify-center rounded-xl border transition ${
                          active
                            ? 'border-accent bg-accent text-white'
                            : 'border-ink/10 bg-bg text-muted hover:border-accent/40 hover:text-ink'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    placeholder="Or paste custom icon image URL"
                    className="input-field py-2 text-xs"
                  />
                  <label className="btn-secondary shrink-0 cursor-pointer px-3 py-2 text-xs">
                    {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                    <span>Upload</span>
                    <input type="file" accept="image/*" onChange={handleIconUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                  className="h-4 w-4 accent-[#1E5631]"
                />
                <span>Display this skill on the public portfolio</span>
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary py-2.5">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary py-2.5">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{editingId ? 'Save Changes' : 'Add Skill'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
