import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, UserCheck, RefreshCw, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { complaintService } from '../../services/complaintService';
import { departmentService } from '../../services/departmentService';
import { categoryService } from '../../services/categoryService';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import {
  COMPLAINT_STATUSES,
  COMPLAINT_PRIORITIES,
  FALLBACK_CATEGORIES,
} from '../../utils/constants';
import { formatDate, getErrorMessage } from '../../utils/formatters';

const INITIAL_FILTERS = {
  search: '',
  status: 'all',
  category: 'all',
  priority: 'all',
  department: 'all',
  startDate: '',
  endDate: '',
  sort: 'newest',
  page: 1,
};

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);

  const [activeComplaint, setActiveComplaint] = useState(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [assignForm, setAssignForm] = useState({
    departmentId: '',
    assignedTo: '',
    priority: 'Medium',
    note: '',
  });
  const [statusForm, setStatusForm] = useState({
    status: 'Under Review',
    priority: 'Medium',
    description: '',
  });

  useEffect(() => {
    departmentService
      .getAll()
      .then((res) => setDepartments(res.data || []))
      .catch(() => {});
    categoryService
      .getAll()
      .then((res) => {
        if (Array.isArray(res?.data) && res.data.length > 0) setCategories(res.data);
      })
      .catch(() => {});
  }, []);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        limit: 10,
        status: filters.status,
        category: filters.category,
        priority: filters.priority,
        department: filters.department,
        sort: filters.sort,
      };
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const res = await complaintService.getAll(params);
      setComplaints(res.data || []);
      setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch complaints.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(loadComplaints, 200);
    return () => clearTimeout(timer);
  }, [loadComplaints]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  };

  const openAssignModal = (complaint) => {
    setActiveComplaint(complaint);
    setAssignForm({
      departmentId: complaint.assignedDepartment?._id || '',
      assignedTo: complaint.assignedTo || '',
      priority: complaint.priority,
      note: '',
    });
    setAssignOpen(true);
  };

  const openStatusModal = (complaint) => {
    setActiveComplaint(complaint);
    setStatusForm({
      status: complaint.status,
      priority: complaint.priority,
      description: '',
    });
    setStatusOpen(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignForm.departmentId) {
      toast.error('Please select a department.');
      return;
    }
    setSaving(true);
    try {
      await complaintService.assign(activeComplaint._id, assignForm);
      toast.success('Complaint assigned successfully.');
      setAssignOpen(false);
      loadComplaints();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Assignment failed.'));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (statusForm.status === 'Rejected' && !statusForm.description.trim()) {
      toast.error('A rejection reason is required.');
      return;
    }
    setSaving(true);
    try {
      await complaintService.updateStatus(activeComplaint._id, {
        status: statusForm.status,
        priority: statusForm.priority,
        description: statusForm.description.trim(),
      });
      toast.success(`Status updated to ${statusForm.status}.`);
      setStatusOpen(false);
      loadComplaints();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Status update failed.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Complaint Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review, filter, assign departments, and update statuses for all citizen complaints.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFilters(INITIAL_FILTERS)}
          className="btn-secondary text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Filters
        </button>
      </div>

      {/* Filters Panel */}
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 lg:col-span-1">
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
          value={filters.priority}
          onChange={(e) => updateFilter('priority', e.target.value)}
          className="input-field"
        >
          <option value="all">All Priorities</option>
          {COMPLAINT_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={filters.department}
          onChange={(e) => updateFilter('department', e.target.value)}
          className="input-field"
        >
          <option value="all">All Departments</option>
          <option value="unassigned">Unassigned Only</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filters.startDate}
          onChange={(e) => updateFilter('startDate', e.target.value)}
          className="input-field"
          aria-label="Start date"
        />

        <input
          type="date"
          value={filters.endDate}
          onChange={(e) => updateFilter('endDate', e.target.value)}
          className="input-field"
          aria-label="End date"
        />

        <select
          value={filters.sort}
          onChange={(e) => updateFilter('sort', e.target.value)}
          className="input-field"
        >
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="updated">Sort: Recently Updated</option>
          <option value="priority">Sort: Priority</option>
          <option value="status">Sort: Status</option>
        </select>
      </div>

      {/* Data Table */}
      {loading ? (
        <LoadingSpinner label="Loading complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No complaints match your filters"
          description="Try resetting your filters or searching with a different keyword."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Citizen</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <tr key={c._id} className="transition hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-navy-900">
                      {c.complaintId}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <p className="font-medium text-slate-800">{c.citizen?.name || '—'}</p>
                      <p className="text-xs text-slate-400">{c.citizen?.email}</p>
                    </td>
                    <td className="max-w-[200px] px-4 py-3">
                      <p className="truncate font-medium text-slate-800">{c.title}</p>
                      <p className="truncate text-xs text-slate-500">{c.address}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{c.category}</td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                      {c.assignedDepartment?.name || (
                        <span className="italic text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/complaints/${c._id}`}
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openAssignModal(c)}
                          className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50"
                          title="Assign Department"
                        >
                          <UserCheck className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openStatusModal(c)}
                          className="rounded-lg p-1.5 text-teal-600 hover:bg-teal-50"
                          title="Update Status"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            total={pagination.total}
            onPageChange={(nextPage) => updateFilter('page', nextPage)}
          />
        </div>
      )}

      {/* Assign Modal */}
      <Modal
        isOpen={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Assign Department"
        subtitle={activeComplaint ? `${activeComplaint.complaintId} — ${activeComplaint.title}` : ''}
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div>
            <label className="label-text">Department *</label>
            <select
              required
              value={assignForm.departmentId}
              onChange={(e) => setAssignForm((p) => ({ ...p, departmentId: e.target.value }))}
              className="input-field"
            >
              <option value="">Select department...</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Staff Member (Optional)</label>
            <input
              type="text"
              value={assignForm.assignedTo}
              onChange={(e) => setAssignForm((p) => ({ ...p, assignedTo: e.target.value }))}
              placeholder="e.g., Field Officer Name"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Priority</label>
            <select
              value={assignForm.priority}
              onChange={(e) => setAssignForm((p) => ({ ...p, priority: e.target.value }))}
              className="input-field"
            >
              {COMPLAINT_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Note (Optional)</label>
            <textarea
              rows={2}
              value={assignForm.note}
              onChange={(e) => setAssignForm((p) => ({ ...p, note: e.target.value }))}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAssignOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Assigning...' : 'Assign'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Status Modal */}
      <Modal
        isOpen={statusOpen}
        onClose={() => setStatusOpen(false)}
        title="Update Status"
        subtitle={activeComplaint ? `${activeComplaint.complaintId} — ${activeComplaint.title}` : ''}
      >
        <form onSubmit={handleStatusSubmit} className="space-y-4">
          <div>
            <label className="label-text">Status</label>
            <select
              value={statusForm.status}
              onChange={(e) => setStatusForm((p) => ({ ...p, status: e.target.value }))}
              className="input-field"
            >
              {COMPLAINT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Priority</label>
            <select
              value={statusForm.priority}
              onChange={(e) => setStatusForm((p) => ({ ...p, priority: e.target.value }))}
              className="input-field"
            >
              {COMPLAINT_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">
              {statusForm.status === 'Rejected'
                ? 'Rejection Reason (Required) *'
                : 'Update Description (Optional)'}
            </label>
            <textarea
              rows={3}
              required={statusForm.status === 'Rejected'}
              value={statusForm.description}
              onChange={(e) => setStatusForm((p) => ({ ...p, description: e.target.value }))}
              placeholder={
                statusForm.status === 'Rejected'
                  ? 'Provide a clear reason for rejection...'
                  : 'Add progress details for the citizen...'
              }
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setStatusOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-teal">
              {saving ? 'Updating...' : 'Save Status'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
