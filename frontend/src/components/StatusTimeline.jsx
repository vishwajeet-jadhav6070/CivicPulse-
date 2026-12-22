import { CheckCircle2, Clock, UserCheck, Wrench, XCircle, FileText } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';
import StatusBadge from './StatusBadge';

const STATUS_ICON_MAP = {
  Submitted: FileText,
  'Under Review': Clock,
  Assigned: UserCheck,
  'In Progress': Wrench,
  Resolved: CheckCircle2,
  Rejected: XCircle,
};

const ICON_BG_MAP = {
  Submitted: 'bg-slate-100 text-slate-600',
  'Under Review': 'bg-amber-100 text-amber-700',
  Assigned: 'bg-blue-100 text-blue-700',
  'In Progress': 'bg-indigo-100 text-indigo-700',
  Resolved: 'bg-teal-100 text-teal-700',
  Rejected: 'bg-red-100 text-red-700',
};

export default function StatusTimeline({ history = [] }) {
  if (!history.length) {
    return <p className="text-sm text-slate-500">No status history recorded yet.</p>;
  }

  const ordered = [...history].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <ol className="relative space-y-5 border-l-2 border-slate-200 pl-6">
      {ordered.map((entry, idx) => {
        const Icon = STATUS_ICON_MAP[entry.status] || FileText;
        const bgClass = ICON_BG_MAP[entry.status] || ICON_BG_MAP.Submitted;
        const actorName = entry.updatedBy?.name || 'System';
        const actorRole = entry.updatedBy?.role;

        return (
          <li key={entry._id || `${entry.status}-${idx}`} className="relative">
            <span
              className={`absolute -left-[35px] flex h-7 w-7 items-center justify-center rounded-full ring-4 ring-white ${bgClass}`}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={entry.status} />
                <span className="text-xs text-slate-500">{formatDateTime(entry.timestamp)}</span>
              </div>
              {entry.description && (
                <p className="mt-2 text-sm text-slate-700">{entry.description}</p>
              )}
              <p className="mt-1.5 text-xs text-slate-500">
                Updated by <span className="font-medium text-slate-700">{actorName}</span>
                {actorRole && (
                  <span className="ml-1 uppercase tracking-wide text-[10px] text-slate-400">
                    ({actorRole})
                  </span>
                )}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
