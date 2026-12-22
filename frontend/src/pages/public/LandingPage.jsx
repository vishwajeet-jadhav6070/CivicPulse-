import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  ShieldCheck,
  Send,
  Users,
  Building2,
  Activity,
} from 'lucide-react';
import CategoryIcon from '../../components/CategoryIcon';
import { dashboardService } from '../../services/dashboardService';
import { categoryService } from '../../services/categoryService';
import { FALLBACK_CATEGORIES } from '../../utils/constants';

export default function LandingPage() {
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  useEffect(() => {
    let active = true;
    dashboardService
      .getPublicStats()
      .then((res) => {
        if (active && res?.data) setStats(res.data);
      })
      .catch(() => {
        // Show placeholder dash state if backend is not yet reachable
      });

    categoryService
      .getAll()
      .then((res) => {
        if (active && Array.isArray(res?.data) && res.data.length > 0) {
          setCategories(res.data);
        }
      })
      .catch(() => {
        // Use fallback display labels
      });

    return () => {
      active = false;
    };
  }, []);

  const steps = [
    {
      number: '01',
      title: 'Capture & Submit',
      description:
        'Describe the public issue, upload a clear photograph, choose a category, and attach the street address or map pin.',
      icon: Camera,
    },
    {
      number: '02',
      title: 'Review & Assign',
      description:
        'Municipal administrators verify the complaint, set its priority level, and route it to the responsible department.',
      icon: ClipboardCheck,
    },
    {
      number: '03',
      title: 'Track Progress Live',
      description:
        'Receive instant notifications and follow every status change from submission to active repair work.',
      icon: Activity,
    },
    {
      number: '04',
      title: 'Verified Resolution',
      description:
        'Once fixed, the issue is marked Resolved with a complete timestamped audit trail accessible to you.',
      icon: CheckCircle2,
    },
  ];

  const statItems = [
    {
      label: 'Total Issues Reported',
      value: stats ? stats.totalComplaints : '—',
      icon: Send,
    },
    {
      label: 'Issues Resolved',
      value: stats ? stats.resolvedComplaints : '—',
      icon: CheckCircle2,
    },
    {
      label: 'Active Departments',
      value: stats ? stats.activeDepartments : '—',
      icon: Building2,
    },
    {
      label: 'Registered Citizens',
      value: stats ? stats.registeredCitizens : '—',
      icon: Users,
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-navy-900 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Official Digital Civic Reporting Platform
            </div>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Building Better Communities, One Report at a Time.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              CivicPulse connects residents directly with municipal departments. Report potholes, water leaks, broken streetlights, or sanitation issues with photos and location—and track every update until resolution.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/report" className="btn-teal px-6 py-3 text-sm font-semibold">
                Report an Issue
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 rounded-lg border border-navy-600 bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-700"
              >
                How It Works
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-navy-700 bg-navy-800/70 p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-navy-700 pb-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-teal-400">
                    Platform Status
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-white">Resolution Workflow</h2>
                </div>
                <span className="rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300">
                  {stats ? `${stats.resolutionRate}% resolved` : 'Live tracking'}
                </span>
              </div>
              <ul className="mt-5 space-y-3.5 text-sm">
                {[
                  { label: 'Submitted', desc: 'Logged with unique tracking ID', dot: 'bg-slate-400' },
                  { label: 'Under Review', desc: 'Verified by municipal admin', dot: 'bg-amber-400' },
                  { label: 'Assigned', desc: 'Routed to specialized department', dot: 'bg-blue-400' },
                  { label: 'In Progress', desc: 'Field crew actively resolving', dot: 'bg-indigo-400' },
                  { label: 'Resolved', desc: 'Issue closed with full audit log', dot: 'bg-teal-400' },
                ].map((stage) => (
                  <li key={stage.label} className="flex items-start gap-3">
                    <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${stage.dot}`} />
                    <div>
                      <p className="font-semibold text-white">{stage.label}</p>
                      <p className="text-xs text-slate-400">{stage.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Live Statistics Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {statItems.map((item) => (
            <div key={item.label} className="card flex items-center gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-900">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-navy-900">{item.value}</p>
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
        {stats === null && (
          <p className="mt-3 text-center text-xs text-slate-400">
            Live database metrics appear automatically when connected to the CivicPulse API.
          </p>
        )}
      </section>

      {/* Issue Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Issue Categories
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
            What You Can Report
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Every complaint is categorized and routed to the right municipal department for faster turnaround.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat._id || cat.name}
              className="card group flex flex-col justify-between p-6 transition hover:border-teal-200 hover:shadow-card-hover"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-50 text-teal-700 transition group-hover:bg-teal-600 group-hover:text-white">
                  <CategoryIcon name={cat.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-navy-900">{cat.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {cat.description || 'Report issues related to this municipal category.'}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-medium text-teal-700">
                <MapPin className="h-3.5 w-3.5" />
                Location & photo supported
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Simple & Transparent
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
              How CivicPulse Works
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Four clear steps from spotting a neighborhood issue to seeing it resolved.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.number} className="rounded-xl border border-slate-200 bg-slate-50/70 p-6">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-extrabold text-teal-600/80">{step.number}</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-white">
                    <step.icon className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="mt-4 text-base font-semibold text-navy-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-navy-900 px-8 py-12 text-white md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Spotted an issue in your neighborhood?
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Create your free citizen account to report problems, upload photos, and track municipal progress in real time.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register" className="btn-teal px-6 py-3">
              Create Citizen Account
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-lg border border-navy-600 bg-navy-800 px-6 py-3 text-sm font-medium text-white transition hover:bg-navy-700"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
