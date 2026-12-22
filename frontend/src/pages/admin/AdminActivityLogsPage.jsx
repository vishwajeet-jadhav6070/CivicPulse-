import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';

export default function AdminActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    dashboardService
      .getActivityLogs(60)
      .then((res) => {
        if (active) setLogs(res.data || []);
      })
      .catch((err) => {
        toast.error(getErrorMessage(err, 'Failed to load activity logs.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Activity Logs</h1>
        <p className="mt-1 text-sm text-slate-500">
          Chronological audit trail of complaint submissions, assignments, and status updates.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading activity logs..." />
      ) : logs.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity logged yet"
          description="Complaint updates and status changes will appear here chronologically."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Complaint</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Updated By</th>
                  <th className="px-5 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log, idx) => (
                  <tr key={`${log.complaintId}-${log.timestamp}-${idx}`} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-500">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="px-5 py-3">
                      <Link
                        to={`/complaints/${log.complaintObjectId}`}
                        className="font-mono text-xs font-semibold text-teal-700 hover:underline"
                      >
                        {log.complaintId}
                      </Link>
                      <p className="max-w-xs truncate text-xs text-slate-500">{log.title}</p>
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={log.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-700">
                      <span className="font-medium">{log.updatedByName}</span>
                      <span className="ml-1 uppercase text-[10px] text-slate-400">
                        ({log.updatedByRole})
                      </span>
                    </td>
                    <td className="max-w-md px-5 py-3 text-xs text-slate-600">
                      {log.description || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
