import { Link } from 'react-router-dom';
import { ShieldCheck, Target, Users, Lock, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  const pillars = [
    {
      title: 'Civic Transparency',
      description:
        'Every status transition is timestamped and logged with the administrator or department responsible, creating clear accountability.',
      icon: ShieldCheck,
    },
    {
      title: 'Faster Department Routing',
      description:
        'Categorized issues with photos and exact locations enable municipal teams to prioritize and dispatch crews without delay.',
      icon: Target,
    },
    {
      title: 'Citizen Engagement',
      description:
        'Residents stay informed through direct notifications and a clean tracking timeline instead of making repeated follow-up calls.',
      icon: Users,
    },
    {
      title: 'Role-Based Security',
      description:
        'JWT authentication, bcrypt password hashing, input validation, and strict authorization ensure data privacy across citizen and admin roles.',
      icon: Lock,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          About CivicPulse
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-navy-900">
          Modernizing Municipal Issue Resolution
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          CivicPulse is a full-stack public issue reporting and management platform built with the MERN stack (MongoDB, Express.js, React.js, and Node.js). It bridges the communication gap between citizens and local municipal administration through a centralized, transparent digital workflow.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {pillars.map((item) => (
          <div key={item.title} className="card p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <item.icon className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-navy-900">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-8">
        <h2 className="text-xl font-bold text-navy-900">Platform Architecture</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          The backend follows a modular RESTful architecture with separated models, controllers, routes, middleware, and services backed by MongoDB and Mongoose. Uploaded photographs are strictly validated by MIME type and file size via Multer. The React frontend provides dedicated responsive portals for citizens and administrators, complete with Recharts analytics and optional OpenStreetMap location pinning.
        </p>
        <div className="mt-6">
          <Link to="/report" className="btn-primary">
            Start Reporting an Issue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
