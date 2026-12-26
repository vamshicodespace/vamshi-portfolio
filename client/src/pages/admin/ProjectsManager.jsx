import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  ArrowUp,
  ArrowDown,
  Upload,
  ExternalLink,
  Github,
  X,
  Loader2,
} from 'lucide-react';
import { apiRequest, uploadImageFile } from '../../api/client';
import { useToast } from '../../components/Toast';

const EMPTY_PROJECT = {
  title: '',
  description: '',
  category: 'MERN Stack',
  year: String(new Date().getFullYear()),
  image: '',
  technologiesText: '',
  liveDemoUrl: '',
  githubUrl: '',
  featured: false,
  enabled: true,
};

export default function ProjectsManager() {
  const { showToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadProjects = async () => {
    try {
      const res = await apiRequest('/admin/projects', { auth: true });
      setProjects(res.projects || []);
    } catch (err) {
      showToast(err.message || 'Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      title: p.title || '',
      description: p.description || '',
      category: p.category || 'Full Stack',
      year: p.year || String(new Date().getFullYear()),
      image: p.image || '',
      technologiesText: (p.technologies || []).join(', '),
      liveDemoUrl: p.liveDemoUrl || '',
      githubUrl: p.githubUrl || '',
      featured: Boolean(p.featured),
      enabled: p.enabled !== false,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadImageFile(file);
      setForm((prev) => ({ ...prev, image: res.url }));
      showToast('Project image uploaded.');
    } catch (err) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      showToast('Title and description are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        year: form.year.trim(),
        image: form.image.trim(),
        technologies: form.technologiesText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        liveDemoUrl: form.liveDemoUrl.trim(),
        githubUrl: form.githubUrl.trim(),
        featured: form.featured,
        enabled: form.enabled,
      };
      if (editingId) {
        await apiRequest(`/admin/projects/${editingId}`, {
          method: 'PUT',
          auth: true,
          body: payload,
        });
        showToast('Project updated.');
      } else {
        await apiRequest('/admin/projects', {
          method: 'POST',
          auth: true,
          body: payload,
        });
        showToast('Project added.');
      }
      setModalOpen(false);
      await loadProjects();
    } catch (err) {
      showToast(err.message || 'Failed to save project', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (p) => {
    try {
      await apiRequest(`/admin/projects/${p._id}`, {
        method: 'PUT',
        auth: true,
        body: { featured: !p.featured },
      });
      await loadProjects();
      showToast(p.featured ? 'Removed from featured.' : 'Marked as featured.');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  const moveProject = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= projects.length) return;
    const next = [...projects];
    [next[idx], next[target]] = [next[target], next[idx]];
    setProjects(next);
    try {
      await apiRequest('/admin/projects/reorder', {
        method: 'PATCH',
        auth: true,
        body: { items: next.map((p, i) => ({ id: p._id, order: i + 1 })) },
      });
      showToast('Project order updated.');
    } catch (err) {
      showToast(err.message || 'Reorder failed', 'error');
      await loadProjects();
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete project "${p.title}"?`)) return;
    try {
      await apiRequest(`/admin/projects/${p._id}`, { method: 'DELETE', auth: true });
      showToast('Project deleted.');
      await loadProjects();
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error');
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
          <h1 className="font-display text-2xl font-bold text-ink">Projects Management</h1>
          <p className="mt-1 text-sm text-muted">
            Add, edit, feature, upload thumbnails, and reorder your portfolio projects.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="admin-card py-12 text-center text-sm text-muted">
          No projects yet. Click &ldquo;Add Project&rdquo; to showcase your work.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p, idx) => (
            <div key={p._id} className="admin-card flex flex-col overflow-hidden p-0">
              <div className="relative aspect-[16/9] bg-sage/60">
                {p.image ? (
                  <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-muted">
                    No thumbnail
                  </div>
                )}
                {p.featured && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-semibold text-accent shadow-sm">
                    <Star className="h-3 w-3 fill-accent text-accent" />
                    Featured
                  </span>
                )}
                {!p.enabled && (
                  <span className="absolute right-3 top-3 rounded-full bg-ink/75 px-2.5 py-1 text-[11px] font-medium text-white">
                    Hidden
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-sage px-2.5 py-0.5 font-mono text-[10px] font-medium text-accent">
                    {p.category}
                  </span>
                  <span className="font-mono text-xs text-muted">{p.year}</span>
                </div>
                <h3 className="mt-3 text-base font-bold text-ink">{p.title}</h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-muted">
                  {p.description}
                </p>

                {p.technologies?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-bg px-2 py-0.5 text-[11px] text-ink/80"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-ink/[0.06] pt-3">
                  <div className="flex items-center gap-2 text-xs text-muted">
                    {p.liveDemoUrl && (
                      <a
                        href={p.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-accent"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Live
                      </a>
                    )}
                    {p.githubUrl && (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-accent"
                      >
                        <Github className="h-3.5 w-3.5" />
                        Code
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveProject(idx, -1)}
                      disabled={idx === 0}
                      className="rounded-lg p-1.5 text-muted hover:bg-sage disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveProject(idx, 1)}
                      disabled={idx === projects.length - 1}
                      className="rounded-lg p-1.5 text-muted hover:bg-sage disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFeatured(p)}
                      className="rounded-lg p-1.5 text-muted hover:bg-sage hover:text-accent"
                      title="Toggle featured"
                    >
                      <Star className={`h-4 w-4 ${p.featured ? 'fill-accent text-accent' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="rounded-lg p-1.5 text-muted hover:bg-sage hover:text-accent"
                      aria-label="Edit project"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete project"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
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
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-ink/10 bg-surface p-6 shadow-card"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">
                {editingId ? 'Edit Project' : 'Add Project'}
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
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-ink">Project Title</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. TaskFlow SaaS"
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="MERN Stack, AI / ML, Frontend..."
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">Completion Year</label>
                  <input
                    type="text"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2026"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Description</label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the project goals, architecture, and impact..."
                  className="input-field resize-y"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.technologiesText}
                  onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                  placeholder="React, Node.js, Express, MongoDB"
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">Live Demo URL</label>
                  <input
                    type="url"
                    value={form.liveDemoUrl}
                    onChange={(e) => setForm({ ...form, liveDemoUrl: e.target.value })}
                    placeholder="https://example.com"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">GitHub Source URL</label>
                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Project Thumbnail</label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="h-20 w-32 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-sage/60">
                    {form.image ? (
                      <img src={form.image} alt="Preview" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[11px] text-muted">
                        Preview
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <input
                      type="text"
                      value={form.image}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                      placeholder="Paste image URL or upload"
                      className="input-field py-2 text-xs"
                    />
                    <label className="btn-secondary w-fit cursor-pointer px-3 py-2 text-xs">
                      {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                      <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 accent-[#1E5631]"
                  />
                  <span>Featured Project</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={form.enabled}
                    onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                    className="h-4 w-4 accent-[#1E5631]"
                  />
                  <span>Visible on Portfolio</span>
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary py-2.5">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary py-2.5">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{editingId ? 'Save Changes' : 'Add Project'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
