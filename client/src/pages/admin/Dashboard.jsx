import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FolderKanban,
  Code2,
  Mail,
  ArrowUpRight,
  Clock,
  Loader2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { apiRequest } from '../../api/client';

function formatRelative(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiRequest('/admin/dashboard', { auth: true });
        setData(res);
      } catch (err) {
        setError(err.message || 'Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-card border-red-200 bg-red-50 text-sm text-red-700">{error}</div>
    );
  }

  const { summary, visitorSeries, recentMessages, recentUpdates } = data;

  const kpis = [
    {
      label: 'Total Visitors',
      value: summary.totalVisitors,
      sub: `${summary.totalUniqueVisitors} unique visits`,
      Icon: Users,
    },
    {
      label: 'Total Projects',
      value: summary.totalProjects,
      sub: `${summary.featuredProjects} featured`,
      Icon: FolderKanban,
      to: '/admin/projects',
    },
    {
      label: 'Total Skills',
      value: summary.totalSkills,
      sub: `${summary.activeSkills} active`,
      Icon: Code2,
      to: '/admin/skills',
    },
    {
      label: 'Contact Messages',
      value: summary.totalMessages,
      sub: `${summary.unreadMessages} unread`,
      Icon: Mail,
      to: '/admin/messages',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-muted">
          Track visitors, manage portfolio content, and stay on top of incoming messages.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, sub, Icon, to }) => {
          const content = (
            <div className="admin-card flex h-full flex-col justify-between transition hover:border-accent/30 hover:shadow-card">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-muted">
                  {label}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage text-accent">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4">
                <p className="font-display text-3xl font-bold text-ink">{value}</p>
                <p className="mt-1 text-xs text-muted">{sub}</p>
              </div>
            </div>
          );
          return to ? (
            <Link key={label} to={to} className="block">
              {content}
            </Link>
          ) : (
            <div key={label}>{content}</div>
          );
        })}
      </div>

      {/* Monthly Visitor Chart */}
      <div className="admin-card">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Monthly Visitors</h2>
            <p className="text-xs text-muted">Page views and unique visitors over the last 6 months</p>
          </div>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={visitorSeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="sageViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1E5631" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#1E5631" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(22,33,26,0.06)" vertical={false} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#526358' }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#526358' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid rgba(22,33,26,0.08)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  boxShadow: '0 8px 30px rgba(22,33,26,0.08)',
                }}
              />
              <Area
                type="monotone"
                dataKey="views"
                name="Total Views"
                stroke="#1E5631"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#sageViews)"
              />
              <Area
                type="monotone"
                dataKey="unique"
                name="Unique Visitors"
                stroke="#3D7A52"
                strokeWidth={2}
                strokeDasharray="4 4"
                fill="none"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Messages + Updates */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="admin-card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">Recent Messages</h2>
            <Link
              to="/admin/messages"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              <span>View all</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">
              No contact messages yet. Messages sent via your portfolio form will appear here.
            </p>
          ) : (
            <div className="divide-y divide-ink/[0.06]">
              {recentMessages.map((msg) => (
                <Link
                  key={msg._id}
                  to="/admin/messages"
                  className="flex items-start justify-between gap-3 py-3 transition hover:opacity-80"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!msg.isRead && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
                      )}
                      <p className="truncate text-sm font-semibold text-ink">{msg.name}</p>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {msg.subject || msg.message}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted">
                    {formatRelative(msg.createdAt)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="admin-card">
          <h2 className="mb-4 font-display text-lg font-bold text-ink">Recent Updates</h2>
          {recentUpdates.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">
              Portfolio activity will appear here as you make updates.
            </p>
          ) : (
            <div className="divide-y divide-ink/[0.06]">
              {recentUpdates.map((item) => (
                <div key={item._id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{item.action}</p>
                    {item.details && (
                      <p className="mt-0.5 truncate text-xs text-muted">{item.details}</p>
                    )}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted">
                    <Clock className="h-3 w-3" />
                    {formatRelative(item.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
