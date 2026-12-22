import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Building2,
  User,
  Calendar,
  Edit3,
  Trash2,
  AlertTriangle,
  UserCheck,
  RefreshCw,
  Mail,
  Phone,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { complaintService } from '../../services/complaintService';
import { departmentService } from '../../services/departmentService';
import { categoryService } from '../../services/categoryService';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import StatusTimeline from '../../components/StatusTimeline';
import LocationPicker from '../../components/LocationPicker';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import { COMPLAINT_STATUSES, COMPLAINT_PRIORITIES, FALLBACK_CATEGORIES } from '../../utils/constants';
import { formatDateTime, getImageUrl, getErrorMessage } from '../../utils/formatters';

export default function ComplaintDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);

  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    category: '',
    address: '',
    priority: 'Medium',
  });
  const [statusForm, setStatusForm] = useState({
    status: 'Under Review',
    priority: 'Medium',
    description: '',
  });
  const [assignForm, setAssignForm] = useState({
    departmentId: '',
    assignedTo: '',
    priority: 'Medium',
    note: '',
  });

  const loadComplaint = useCallback(async () => {
    setLoading(true);
    try {
      const res = await complaintService.getById(id);
      const doc = res.data;
      setComplaint(doc);
      setEditForm({
        title: doc.title,
        description: doc.description,
        category: doc.category,
        address: doc.address,
        priority: doc.priority,
      });
      setStatusForm({
        status: doc.status,
        priority: doc.priority,
        description: '',
      });
      setAssignForm({
        departmentId: doc.assignedDepartment?._id || '',
        assignedTo: doc.assignedTo || '',
        priority: doc.priority,
        note: '',
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load complaint details.'));
      navigate(isAdmin ? '/admin/complaints' : '/my-complaints');
    } finally {
      setLoading(false);
    }
  }, [id, isAdmin, navigate]);

  useEffect(() => {
    loadComplaint();
    categoryService
      .getAll()
      .then((res) => {
        if (Array.isArray(res?.data) && res.data.length > 0) setCategories(res.data);
      })
      .catch(() => {});

    if (isAdmin) {
      departmentService
        .getAll()
        .then((res) => {
          setDepartments(res.data || []);
        })
        .catch(() => {});
    }
  }, [loadComplaint, isAdmin]);

  if (loading || !complaint) {
    return <LoadingSpinner label="Loading complaint details..." />;
  }

  const isOwner = complaint.citizen?._id === user?._id;
  const canCitizenEdit =
    isOwner && ['Submitted', 'Under Review'].includes(complaint.status);
  const canDelete = isAdmin || canCitizenEdit;

  const hasCoords =
    Array.isArray(complaint.location?.coordinates) &&
    complaint.location.coordinates.length === 2;
  const lng = hasCoords ? complaint.location.coordinates[0] : null;
  const lat = hasCoords ? complaint.location.coordinates[1] : null;

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const fd = new FormData();
      Object.entries(editForm).forEach(([k, v]) => fd.append(k, v));
      const res = await complaintService.update(complaint._id, fd);
      setComplaint(res.data);
      setEditOpen(false);
      toast.success('Complaint updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update complaint.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    const label = isAdmin ? 'permanently delete' : 'withdraw';
    if (!window.confirm(`Are you sure you want to ${label} complaint ${complaint.complaintId}?`)) {
      return;
    }
    setActionLoading(true);
    try {
      await complaintService.remove(complaint._id);
      toast.success(isAdmin ? 'Complaint deleted.' : 'Complaint withdrawn.');
      navigate(isAdmin ? '/admin/complaints' : '/my-complaints');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Action failed.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (statusForm.status === 'Rejected' && !statusForm.description.trim()) {
      toast.error('Please enter a reason when rejecting a complaint.');
      return;
    }
    setActionLoading(true);
    try {
      const res = await complaintService.updateStatus(complaint._id, {
        status: statusForm.status,
        priority: statusForm.priority,
        description: statusForm.description.trim(),
      });
      setComplaint(res.data);
      setStatusOpen(false);
      toast.success(`Status updated to ${statusForm.status}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update status.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignForm.departmentId) {
      toast.error('Please select a department.');
      return;
    }
    setActionLoading(true);
    try {
      const res = await complaintService.assign(complaint._id, assignForm);
      setComplaint(res.data);
      setAssignOpen(false);
      toast.success('Department assigned successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to assign department.'));
    } finally {
      setActionLoading(false);
    }
  };

  const imageUrl = getImageUrl(complaint.image);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to={isAdmin ? '/admin/complaints' : '/my-complaints'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 transition hover:bg-slate-50"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-teal-700">
                {complaint.complaintId}
              </span>
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
            </div>
            <h1 className="mt-1 text-xl font-bold text-navy-900 sm:text-2xl">
              {complaint.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => setAssignOpen(true)}
                className="btn-secondary text-xs"
              >
                <UserCheck className="h-4 w-4" />
                Assign
              </button>
              <button
                type="button"
                onClick={() => setStatusOpen(true)}
                className="btn-teal text-xs"
              >
                <RefreshCw className="h-4 w-4" />
                Update Status
              </button>
            </>
          )}
          {(canCitizenEdit || isAdmin) && (
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="btn-secondary text-xs"
            >
              <Edit3 className="h-4 w-4" />
              Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={actionLoading}
              className="btn-danger text-xs"
            >
              <Trash2 className="h-4 w-4" />
              {isAdmin ? 'Delete' : 'Withdraw'}
            </button>
          )}
        </div>
      </div>

      {complaint.status === 'Rejected' && complaint.rejectionReason && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">Complaint Rejected</p>
            <p className="mt-0.5">{complaint.rejectionReason}</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Complaint Details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h2 className="text-base font-semibold text-navy-900">Issue Description</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {complaint.description}
            </p>

            {imageUrl && (
              <div className="mt-5">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Attached Photograph
                </h3>
                <a href={imageUrl} target="_blank" rel="noreferrer">
                  <img
                    src={imageUrl}
                    alt={complaint.title}
                    className="max-h-96 w-full rounded-xl border border-slate-200 object-cover transition hover:opacity-95"
                  />
                </a>
              </div>
            )}
          </div>

          {/* Location Map */}
          <div className="card p-6">
            <h2 className="text-base font-semibold text-navy-900">Location Details</h2>
            <p className="mt-2 flex items-start gap-2 text-sm text-slate-700">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
              <span>{complaint.address}</span>
            </p>
            {hasCoords && (
              <div className="mt-4">
                <LocationPicker latitude={lat} longitude={lng} readOnly height="260px" />
              </div>
            )}
          </div>

          {/* Status Timeline */}
          <div className="card p-6">
            <h2 className="mb-5 text-base font-semibold text-navy-900">
              Status Timeline & Updates
            </h2>
            <StatusTimeline history={complaint.statusHistory} />
          </div>
        </div>

        {/* Metadata Sidebar */}
        <div className="space-y-6">
          <div className="card space-y-4 p-6">
            <h2 className="text-base font-semibold text-navy-900">Complaint Summary</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Category</dt>
                <dd className="text-right font-medium text-slate-800">{complaint.category}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Priority</dt>
                <dd>
                  <PriorityBadge priority={complaint.priority} />
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Status</dt>
                <dd>
                  <StatusBadge status={complaint.status} />
                </dd>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Building2 className="h-3.5 w-3.5" /> Assigned Department
                </dt>
                <dd className="mt-1 font-medium text-navy-900">
                  {complaint.assignedDepartment?.name || 'Not assigned yet'}
                </dd>
                {complaint.assignedTo && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    Staff: {complaint.assignedTo}
                  </p>
                )}
              </div>
              <div className="border-t border-slate-100 pt-3">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Calendar className="h-3.5 w-3.5" /> Submitted On
                </dt>
                <dd className="mt-1 text-slate-800">{formatDateTime(complaint.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Last Updated</dt>
                <dd className="mt-1 text-slate-800">{formatDateTime(complaint.updatedAt)}</dd>
              </div>
            </dl>
          </div>

          {isAdmin && complaint.citizen && (
            <div className="card space-y-3 p-6">
              <h2 className="text-base font-semibold text-navy-900">Citizen Information</h2>
              <div className="space-y-2 text-sm text-slate-700">
                <p className="flex items-center gap-2 font-medium text-navy-900">
                  <User className="h-4 w-4 text-teal-600" />
                  {complaint.citizen.name}
                </p>
                <p className="flex items-center gap-2 text-slate-600">
                  <Mail className="h-4 w-4 text-slate-400" />
                  {complaint.citizen.email}
                </p>
                {complaint.citizen.phone && (
                  <p className="flex items-center gap-2 text-slate-600">
                    <Phone className="h-4 w-4 text-slate-400" />
                    {complaint.citizen.phone}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Complaint"
        subtitle={`Updating ${complaint.complaintId}`}
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="label-text">Title</label>
            <input
              type="text"
              required
              minLength={5}
              value={editForm.title}
              onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
              className="input-field"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Category</label>
              <select
                value={editForm.category}
                onChange={(e) => setEditForm((p) => ({ ...p, category: e.target.value }))}
                className="input-field"
              >
                {categories.map((c) => (
                  <option key={c._id || c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Priority</label>
              <select
                value={editForm.priority}
                onChange={(e) => setEditForm((p) => ({ ...p, priority: e.target.value }))}
                className="input-field"
              >
                {COMPLAINT_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Address</label>
            <input
              type="text"
              required
              minLength={5}
              value={editForm.address}
              onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={4}
              required
              minLength={15}
              value={editForm.description}
              onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={actionLoading} className="btn-primary">
              {actionLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Admin Update Status Modal */}
      <Modal
        isOpen={statusOpen}
        onClose={() => setStatusOpen(false)}
        title="Update Complaint Status"
        subtitle={`Record a status transition for ${complaint.complaintId}`}
      >
        <form onSubmit={handleStatusSubmit} className="space-y-4">
          <div>
            <label className="label-text">New Status</label>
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
                : 'Progress Update Note (Optional)'}
            </label>
            <textarea
              rows={3}
              required={statusForm.status === 'Rejected'}
              value={statusForm.description}
              onChange={(e) => setStatusForm((p) => ({ ...p, description: e.target.value }))}
              placeholder={
                statusForm.status === 'Rejected'
                  ? 'Explain clearly why this complaint is invalid or duplicate...'
                  : 'Add an update visible on the citizen timeline...'
              }
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setStatusOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={actionLoading} className="btn-teal">
              {actionLoading ? 'Updating...' : 'Update Status'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Admin Assign Department Modal */}
      <Modal
        isOpen={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Assign Department"
        subtitle={`Route ${complaint.complaintId} to a municipal department`}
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
              <option value="">Select a department...</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Assigned Staff Member (Optional)</label>
            <input
              type="text"
              value={assignForm.assignedTo}
              onChange={(e) => setAssignForm((p) => ({ ...p, assignedTo: e.target.value }))}
              placeholder="e.g., Rajesh Sharma"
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
            <label className="label-text">Assignment Note (Optional)</label>
            <textarea
              rows={2}
              value={assignForm.note}
              onChange={(e) => setAssignForm((p) => ({ ...p, note: e.target.value }))}
              placeholder="Instructions for the department team..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAssignOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={actionLoading} className="btn-primary">
              {actionLoading ? 'Assigning...' : 'Confirm Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
