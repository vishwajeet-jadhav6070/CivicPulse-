import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  FileText,
  Clock,
  UserCheck,
  Wrench,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Users,
  Building2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import toast from 'react-hot-toast';
import { dashboardService } from '../../services/dashboardService';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { STATUS_COLORS } from '../../utils/constants';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    dashboardService
      .getAdminDashboard()
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        toast.error(getErrorMessage(err, 'Failed to load admin analytics.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading administration analytics..." />;
  }

  const stats = data?.stats || {};
  const byCategory = data?.charts?.byCategory || [];
  const byStatus = (data?.charts?.byStatus || []).filter((s) => s.value > 0);
  const monthlyTrend = data?.charts?.monthlyTrend || [];
  const recentActivity = data?.recentActivity || [];
  const recentComplaints = data?.recentComplaints || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Administrator Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time overview of reported issues, resolution metrics, and municipal activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/departments" className="btn-secondary text-xs">
            <Building2 className="h-4 w-4" />
            Manage Departments
          </Link>
          <Link to="/admin/complaints" className="btn-teal text-xs">
            <ClipboardList className="h-4 w-4" />
            Manage Complaints
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid (All 7 complaint counts) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Complaints"
          value={stats.total ?? 0}
          subtitle={`${stats.resolutionRate ?? 0}% resolution rate`}
          icon={ClipboardList}
          accent="navy"
        />
        <StatCard
          title="New (Submitted)"
          value={stats.submitted ?? 0}
          subtitle="Awaiting initial review"
          icon={FileText}
          accent="slate"
        />
        <StatCard
          title="Under Review"
          value={stats.underReview ?? 0}
          subtitle="Being verified"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Assigned"
          value={stats.assigned ?? 0}
          subtitle="Sent to departments"
          icon={UserCheck}
          accent="blue"
        />
        <StatCard
          title="In Progress"
          value={stats.inProgress ?? 0}
          subtitle="Active field work"
          icon={Wrench}
          accent="indigo"
        />
        <StatCard
          title="Resolved"
          value={stats.resolved ?? 0}
          subtitle="Completed reports"
          icon={CheckCircle2}
          accent="teal"
        />
        <StatCard
          title="Rejected"
          value={stats.rejected ?? 0}
          subtitle="Invalid or duplicate"
          icon={XCircle}
          accent="red"
        />
        <StatCard
          title="Registered Citizens"
          value={stats.totalCitizens ?? 0}
          subtitle={`${stats.totalDepartments ?? 0} active departments`}
          icon={Users}
          accent="navy"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Complaints by Category */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-navy-900">Complaints by Category</h2>
          <p className="mb-4 text-xs text-slate-500">Distribution across issue types</p>
          {byCategory.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">No complaint data yet.</p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategory} margin={{ top: 8, right: 16, left: -12, bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    angle={-18}
                    textAnchor="end"
                    height={55}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Complaints" fill="#0f223d" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Complaints by Status */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-navy-900">Complaints by Status</h2>
          <p className="mb-4 text-xs text-slate-500">Current workflow distribution</p>
          {byStatus.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">No complaint data yet.</p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={2}
                  >
                    {byStatus.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_COLORS[entry.name] || '#64748b'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Monthly Trend (full width) */}
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-base font-semibold text-navy-900">Monthly Complaint Trends</h2>
          <p className="mb-4 text-xs text-slate-500">Reported vs. resolved issues over the last 6 months</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyTrend} margin={{ top: 8, right: 20, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="reported"
                  name="Reported"
                  stroke="#0f223d"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Split: Recent Complaints + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-navy-900">Latest Submissions</h2>
            <Link
              to="/admin/complaints"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentComplaints.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-400">No complaints reported yet.</p>
            ) : (
              recentComplaints.map((c) => (
                <Link
                  key={c._id}
                  to={`/complaints/${c._id}`}
                  className="flex items-center justify-between gap-3 px-6 py-3.5 transition hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-navy-900">{c.title}</p>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono font-semibold">{c.complaintId}</span> ·{' '}
                      {c.citizen?.name || 'Citizen'} · {c.category}
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-navy-900">Recent Activity Logs</h2>
            <Link
              to="/admin/activity"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
            >
              Full log <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentActivity.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-400">No activity recorded yet.</p>
            ) : (
              recentActivity.slice(0, 6).map((log, idx) => (
                <div key={`${log.complaintId}-${idx}`} className="px-6 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={`/complaints/${log.complaintObjectId}`}
                      className="font-mono text-xs font-semibold text-teal-700 hover:underline"
                    >
                      {log.complaintId}
                    </Link>
                    <StatusBadge status={log.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-700">{log.description}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {log.updatedByName} · {formatDateTime(log.timestamp)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
