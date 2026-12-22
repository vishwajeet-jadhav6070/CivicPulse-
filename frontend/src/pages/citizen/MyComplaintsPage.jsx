import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, FilePlus2, Eye, MapPin, Building2, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { complaintService } from '../../services/complaintService';
import { categoryService } from '../../services/categoryService';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { COMPLAINT_STATUSES, FALLBACK_CATEGORIES } from '../../utils/constants';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function MyComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    category: 'all',
    sort: 'newest',
    page: 1,
  });

  useEffect(() => {
    categoryService
      .getAll()
      .then((res) => {
        if (Array.isArray(res?.data) && res.data.length > 0) {
          setCategories(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const res = await complaintService.getMy({
        page: filters.page,
        limit: 8,
        status: filters.status,
        category: filters.category,
        search: filters.search.trim(),
        sort: filters.sort,
      });
      setComplaints(res.data || []);
      setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load your complaints.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(fetchComplaints, 200);
    return () => clearTimeout(timer);
  }, [fetchComplaints]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">My Complaints</h1>
          <p className="mt-1 text-sm text-slate-500">
            Search, filter, and track every issue you have submitted.
          </p>
        </div>
        <Link to="/report" className="btn-teal shrink-0">
          <FilePlus2 className="h-4 w-4" />
          Report New Issue
        </Link>
      </div>

      {/* Filters */}
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="Search ID, title, address..."
            className="input-field pl-9"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => updateFilter('status', e.target.value)}
          className="input-field"
        >
          <option value="all">All Statuses</option>
          {COMPLAINT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={filters.category}
          onChange={(e) => updateFilter('category', e.target.value)}
          className="input-field"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c._id || c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={filters.sort}
          onChange={(e) => updateFilter('sort', e.target.value)}
          className="input-field"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSpinner label="Loading complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No matching complaints found"
          description="Try adjusting your filters or submit a new civic issue report."
          action={
            <Link to="/report" className="btn-primary">
              Report an Issue
            </Link>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Complaint ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Submitted</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <tr key={c._id} className="transition hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-navy-900">
                      {c.complaintId}
                    </td>
                    <td className="max-w-xs truncate px-5 py-3.5 font-medium text-slate-800">
                      {c.title}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">{c.category}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                      {c.assignedDepartment?.name || 'Unassigned'}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/complaints/${c._id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-navy-900 transition hover:bg-teal-50 hover:text-teal-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="divide-y divide-slate-100 md:hidden">
            {complaints.map((c) => (
              <div key={c._id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-semibold text-teal-700">
                      {c.complaintId}
                    </p>
                    <h3 className="mt-0.5 text-sm font-semibold text-navy-900">{c.title}</h3>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" /> {c.category}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" />{' '}
                    {c.assignedDepartment?.name || 'Unassigned'}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" /> {formatDate(c.createdAt)}
                  </p>
                </div>
                <Link
                  to={`/complaints/${c._id}`}
                  className="btn-secondary mt-3 w-full py-2 text-xs"
                >
                  View Details
                </Link>
              </div>
            ))}
          </div>

          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            total={pagination.total}
            onPageChange={(nextPage) => updateFilter('page', nextPage)}
          />
        </div>
      )}
    </div>
  );
}
