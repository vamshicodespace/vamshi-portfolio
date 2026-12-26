import { useEffect, useState } from 'react';
import { Mail, MailOpen, Trash2, Reply, Loader2 } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useToast } from '../../components/Toast';

export default function MessagesManager() {
  const { showToast } = useToast();
  const [messages, setMessages] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadMessages = async (statusFilter = filter) => {
    try {
      const qs = statusFilter === 'all' ? '' : `?status=${statusFilter}`;
      const res = await apiRequest(`/admin/messages${qs}`, { auth: true });
      setMessages(res.messages || []);
      if (selected) {
        const updated = (res.messages || []).find((m) => m._id === selected._id);
        setSelected(updated || null);
      }
    } catch (err) {
      showToast(err.message || 'Failed to load messages', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages(filter);
  }, [filter]);

  const markReadState = async (msg, isRead) => {
    try {
      await apiRequest(`/admin/messages/${msg._id}/read`, {
        method: 'PATCH',
        auth: true,
        body: { isRead },
      });
      await loadMessages(filter);
      setSelected((prev) => (prev && prev._id === msg._id ? { ...prev, isRead } : prev));
      showToast(isRead ? 'Marked as read.' : 'Marked as unread.');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    }
  };

  const handleSelect = (msg) => {
    setSelected(msg);
    if (!msg.isRead) {
      markReadState(msg, true);
    }
  };

  const handleDelete = async (msg) => {
    if (!window.confirm(`Delete message from "${msg.name}"?`)) return;
    try {
      await apiRequest(`/admin/messages/${msg._id}`, { method: 'DELETE', auth: true });
      if (selected?._id === msg._id) setSelected(null);
      showToast('Message deleted.');
      await loadMessages(filter);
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
          <h1 className="font-display text-2xl font-bold text-ink">Contact Messages</h1>
          <p className="mt-1 text-sm text-muted">
            Messages submitted through your portfolio contact form.
          </p>
        </div>

        <div className="inline-flex rounded-full bg-surface p-1 shadow-soft">
          {[
            { key: 'all', label: 'All' },
            { key: 'unread', label: 'Unread' },
            { key: 'read', label: 'Read' },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setFilter(opt.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                filter === opt.key ? 'bg-accent text-white' : 'text-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="admin-card py-14 text-center text-sm text-muted">
          No {filter === 'all' ? '' : filter} messages found.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            {messages.map((msg) => {
              const active = selected?._id === msg._id;
              return (
                <button
                  key={msg._id}
                  type="button"
                  onClick={() => handleSelect(msg)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-accent bg-sage/50 shadow-soft'
                      : 'border-ink/[0.07] bg-surface hover:border-accent/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      {!msg.isRead && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
                      )}
                      <span className="truncate text-sm font-semibold text-ink">{msg.name}</span>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs font-medium text-ink/80">
                    {msg.subject || 'Portfolio Inquiry'}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted">{msg.message}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            {selected ? (
              <div className="admin-card sticky top-24 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/[0.07] pb-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink">
                      {selected.subject || 'Portfolio Inquiry'}
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      From <span className="font-semibold text-ink">{selected.name}</span> (
                      <a href={`mailto:${selected.email}`} className="text-accent hover:underline">
                        {selected.email}
                      </a>
                      )
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      Received {new Date(selected.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => markReadState(selected, !selected.isRead)}
                      className="rounded-xl border border-ink/10 p-2 text-muted transition hover:border-accent/40 hover:text-accent"
                      title={selected.isRead ? 'Mark as unread' : 'Mark as read'}
                    >
                      {selected.isRead ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(selected)}
                      className="rounded-xl border border-ink/10 p-2 text-muted transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      title="Delete message"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
                  {selected.message}
                </p>

                <a
                  href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject || 'Your Portfolio Message')}`}
                  className="btn-primary py-2.5 text-xs"
                >
                  <Reply className="h-4 w-4" />
                  <span>Reply via Email</span>
                </a>
              </div>
            ) : (
              <div className="admin-card flex h-56 items-center justify-center text-sm text-muted">
                Select a message to read its details.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
