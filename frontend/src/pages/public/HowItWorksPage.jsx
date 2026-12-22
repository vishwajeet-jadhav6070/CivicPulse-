import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  UserCheck,
  Wrench,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';

export default function HowItWorksPage() {
  const workflow = [
    {
      stage: '1. Submitted',
      description:
        'A citizen registers, submits a complaint with title, category, description, photo evidence, and address or map coordinates. A unique tracking ID (e.g., CP-2026-0001) is generated automatically.',
      icon: FileText,
      color: 'bg-slate-100 text-slate-700',
    },
    {
      stage: '2. Under Review',
      description:
        'An administrator inspects the submission, checks image evidence and location details, adjusts priority (Low to Urgent), and verifies it is not a duplicate.',
      icon: Clock,
      color: 'bg-amber-100 text-amber-700',
    },
    {
      stage: '3. Assigned',
      description:
        'The complaint is routed to the responsible municipal department (e.g., Roads & Infrastructure, Water Supply) and optionally assigned to a field officer.',
      icon: UserCheck,
      color: 'bg-blue-100 text-blue-700',
    },
    {
      stage: '4. In Progress',
      description:
        'The assigned team begins corrective work on site. Progress updates are recorded directly into the complaint timeline and sent as notifications.',
      icon: Wrench,
      color: 'bg-indigo-100 text-indigo-700',
    },
    {
      stage: '5. Resolved',
      description:
        'Once the issue is repaired and verified, the administrator marks it as Resolved with closing remarks. Resolution metrics update automatically on the dashboard.',
      icon: CheckCircle2,
      color: 'bg-teal-100 text-teal-700',
    },
    {
      stage: '6. Rejected (With Reason)',
      description:
        'If a report is invalid, outside municipal jurisdiction, or a duplicate, an administrator marks it Rejected along with a mandatory explanatory reason visible to the citizen.',
      icon: XCircle,
      color: 'bg-red-100 text-red-700',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Complaint Lifecycle
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-navy-900">
          How CivicPulse Works
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Every reported issue follows a standardized six-stage municipal workflow. Citizens can monitor every change through a complete, timestamped status timeline.
        </p>
      </div>

      <div className="mt-12 space-y-4">
        {workflow.map((item) => (
          <div key={item.stage} className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-start">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.color}`}>
              <item.icon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-navy-900">{item.stage}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center gap-4">
        <Link to="/register" className="btn-teal px-6 py-3">
          Create an Account
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link to="/login" className="btn-secondary px-6 py-3">
          Log In to Track Issues
        </Link>
      </div>
    </div>
  );
}
