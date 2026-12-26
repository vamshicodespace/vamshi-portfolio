import { useEffect, useState } from 'react';
import { FileText, Upload, Download, Link2, CheckCircle2, Loader2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useToast } from '../../components/Toast';

export default function ResumeManager() {
  const { showToast } = useToast();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingLink, setSavingLink] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkName, setLinkName] = useState('');

  const loadResume = async () => {
    try {
      const res = await apiRequest('/admin/resume', { auth: true });
      setResume(res.resume);
      setLinkUrl(res.resume?.resumeUrl || '');
      setLinkName(res.resume?.resumeOriginalName || 'Godadhati_Vamshi_Resume.pdf');
    } catch (err) {
      showToast(err.message || 'Failed to load resume details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResume();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showToast('Please select a PDF file.', 'error');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const res = await apiRequest('/admin/resume/upload', {
        method: 'POST',
        auth: true,
        isFormData: true,
        body: fd,
      });
      setResume(res.resume);
      setLinkUrl(res.resume.resumeUrl);
      setLinkName(res.resume.resumeOriginalName);
      showToast('Resume PDF uploaded and updated on portfolio.');
    } catch (err) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleLinkSave = async (e) => {
    e.preventDefault();
    setSavingLink(true);
    try {
      const res = await apiRequest('/admin/resume/link', {
        method: 'PUT',
        auth: true,
        body: { resumeUrl: linkUrl.trim(), resumeOriginalName: linkName.trim() || 'Resume.pdf' },
      });
      setResume(res.resume);
      showToast('Resume download link updated.');
    } catch (err) {
      showToast(err.message || 'Failed to update link', 'error');
    } finally {
      setSavingLink(false);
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
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Resume Management</h1>
        <p className="mt-1 text-sm text-muted">
          Upload a PDF resume or update the external download link used by the &ldquo;Download Resume&rdquo; button.
        </p>
      </div>

      {/* Current Resume Card */}
      <div className="admin-card flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sage text-accent">
            <FileText className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-bold text-ink">
                {resume?.resumeOriginalName || 'No resume configured'}
              </p>
              {resume?.resumeUrl && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2 py-0.5 text-[10px] font-semibold text-accent">
                  <CheckCircle2 className="h-3 w-3" />
                  {resume.resumeIsLocal ? 'Uploaded PDF' : 'External Link'}
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-muted">
              {resume?.resumeUpdatedAt
                ? `Last updated ${new Date(resume.resumeUpdatedAt).toLocaleString()}`
                : 'Upload a PDF or paste a link below.'}
            </p>
          </div>
        </div>

        {resume?.resumeUrl && (
          <a
            href="/api/resume/download"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary shrink-0 py-2.5 text-xs"
          >
            <Download className="h-4 w-4" />
            <span>Preview / Download</span>
          </a>
        )}
      </div>

      {/* Upload PDF */}
      <div className="admin-card">
        <h2 className="font-display text-base font-bold text-ink">Upload or Replace PDF</h2>
        <p className="mt-1 text-xs text-muted">Maximum file size: 10 MB (.pdf only).</p>

        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-accent/25 bg-sage/25 px-6 py-10 text-center transition hover:border-accent/50 hover:bg-sage/45">
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
          ) : (
            <Upload className="h-8 w-8 text-accent" />
          )}
          <span className="mt-3 text-sm font-semibold text-ink">
            {uploading ? 'Uploading resume...' : 'Click to select a PDF resume'}
          </span>
          <span className="mt-1 text-xs text-muted">Replaces the current download file automatically</span>
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileUpload}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      {/* External Link */}
      <form onSubmit={handleLinkSave} className="admin-card space-y-4">
        <div className="flex items-center gap-2">
          <Link2 className="h-4 w-4 text-accent" />
          <h2 className="font-display text-base font-bold text-ink">Use External Download Link</h2>
        </div>
        <p className="text-xs text-muted">
          Prefer hosting your PDF on AWS S3 or Google Drive? Paste the direct PDF link here.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-ink">Resume URL</label>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Display File Name</label>
            <input
              type="text"
              value={linkName}
              onChange={(e) => setLinkName(e.target.value)}
              placeholder="Godadhati_Vamshi_Resume.pdf"
              className="input-field"
            />
          </div>
        </div>

        <button type="submit" disabled={savingLink} className="btn-primary py-2.5">
          {savingLink && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>Update Download Link</span>
        </button>
      </form>
    </div>
  );
}
