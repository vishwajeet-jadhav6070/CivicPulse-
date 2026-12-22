import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FilePlus2,
  ClipboardList,
  Clock,
  Wrench,
  CheckCircle2,
  ArrowRight,
  Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { dashboardService } from '../../services/dashboardService';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    dashboardService
      .getCitizenDashboard()
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        toast.error(getErrorMessage(err, 'Failed to load dashboard data.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  const stats = data?.stats || {
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  };
  const recent = data?.recentComplaints || [];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="card flex flex-col justify-between gap-4 bg-navy-900 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
            Citizen Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="mt-1 text-sm text-slate-300">
            Track your reported civic issues and stay updated on municipal actions.
          </p>
        </div>
        <Link to="/report" className="btn-teal shrink-0 px-5 py-2.5">
          <FilePlus2 className="h-4 w-4" />
          Report New Issue
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Complaints"
          value={stats.total}
          subtitle="All submitted reports"
          icon={ClipboardList}
          accent="navy"
        />
        <StatCard
          title="Pending Review"
          value={stats.pending}
          subtitle="Submitted & under review"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="In Progress"
          value={stats.inProgress}
          subtitle={`${stats.assigned || 0} assigned`}
          icon={Wrench}
          accent="indigo"
        />
        <StatCard
          title="Resolved"
          value={stats.resolved}
          subtitle="Completed issues"
          icon={CheckCircle2}
          accent="teal"
        />
      </div>

      {/* Recent Complaints */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-navy-900">Recent Complaints</h2>
            <p className="text-xs text-slate-500">Your latest reported public issues</p>
          </div>
          <Link
            to="/my-complaints"
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No complaints submitted yet"
              description="Report a pothole, broken streetlight, water leak, or sanitation problem to get started."
              action={
                <Link to="/report" className="btn-teal">
                  <FilePlus2 className="h-4 w-4" />
                  Report Your First Issue
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Title</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((item) => (
                  <tr key={item._id} className="transition hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-6 py-3.5 font-mono text-xs font-semibold text-navy-900">
                      {item.complaintId}
                    </td>
                    <td className="max-w-xs truncate px-6 py-3.5 font-medium text-slate-800">
                      {item.title}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                      {item.category}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        to={`/complaints/${item._id}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
