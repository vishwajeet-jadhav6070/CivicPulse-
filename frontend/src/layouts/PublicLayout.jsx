import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ShieldCheck, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-teal-700' : 'text-slate-600 hover:text-navy-900'
    }`;

  const dashboardPath = isAdmin ? '/admin' : '/dashboard';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-teal-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-navy-900">
                Civic<span className="text-teal-600">Pulse</span>
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/how-it-works" className={navLinkClass}>
              How It Works
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn-primary">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Log In
                </Link>
                <Link to="/register" className="btn-teal">
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/how-it-works" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                How It Works
              </NavLink>
              <NavLink to="/about" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                About
              </NavLink>
              <hr className="border-slate-200" />
              {isAuthenticated ? (
                <Link to={dashboardPath} onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                  Go to Dashboard
                </Link>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                    Log In
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-teal w-full">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-navy-900 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-800 text-teal-400">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <span className="text-lg font-bold text-white">
                  Civic<span className="text-teal-400">Pulse</span>
                </span>
              </div>
              <p className="mt-3 max-w-sm text-sm text-slate-400">
                Connecting citizens and municipal administration to resolve public infrastructure issues quickly, transparently, and accountably.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Platform</h4>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link to="/" className="hover:text-teal-400">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="hover:text-teal-400">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-teal-400">
                    About CivicPulse
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Account</h4>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link to="/login" className="hover:text-teal-400">
                    Citizen & Admin Login
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-teal-400">
                    Citizen Registration
                  </Link>
                </li>
                <li>
                  <Link to="/report" className="hover:text-teal-400">
                    Report a Public Issue
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-navy-800 pt-6 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} CivicPulse — Public Issue Reporting and Management System.
          </div>
        </div>
      </footer>
    </div>
  );
}
