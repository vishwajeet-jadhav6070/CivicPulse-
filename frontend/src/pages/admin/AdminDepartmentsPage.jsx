import { useEffect, useState, useCallback } from 'react';
import { Building2, Tags, Plus, Edit3, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { departmentService } from '../../services/departmentService';
import { categoryService } from '../../services/categoryService';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getErrorMessage } from '../../utils/formatters';

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('departments');

  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [deptForm, setDeptForm] = useState({
    name: '',
    contactEmail: '',
    description: '',
    isActive: true,
  });

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({
    name: '',
    description: '',
    icon: 'AlertCircle',
    isActive: true,
  });

  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [dRes, cRes] = await Promise.all([
        departmentService.getAll(true),
        categoryService.getAll(true),
      ]);
      setDepartments(dRes.data || []);
      setCategories(cRes.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load configuration data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openDeptModal = (dept = null) => {
    setEditingDept(dept);
    setDeptForm(
      dept
        ? {
            name: dept.name,
            contactEmail: dept.contactEmail,
            description: dept.description || '',
            isActive: dept.isActive,
          }
        : { name: '', contactEmail: '', description: '', isActive: true }
    );
    setDeptModalOpen(true);
  };

  const handleDeptSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingDept) {
        await departmentService.update(editingDept._id, deptForm);
        toast.success('Department updated.');
      } else {
        await departmentService.create(deptForm);
        toast.success('Department created.');
      }
      setDeptModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeptDelete = async (dept) => {
    if (!window.confirm(`Delete department "${dept.name}"?`)) return;
    try {
      await departmentService.remove(dept._id);
      toast.success('Department deleted.');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const openCatModal = (cat = null) => {
    setEditingCat(cat);
    setCatForm(
      cat
        ? {
            name: cat.name,
            description: cat.description || '',
            icon: cat.icon || 'AlertCircle',
            isActive: cat.isActive,
          }
        : { name: '', description: '', icon: 'AlertCircle', isActive: true }
    );
    setCatModalOpen(true);
  };

  const handleCatSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingCat) {
        await categoryService.update(editingCat._id, catForm);
        toast.success('Category updated.');
      } else {
        await categoryService.create(catForm);
        toast.success('Category created.');
      }
      setCatModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCatDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await categoryService.remove(cat._id);
      toast.success('Category deleted.');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading departments and categories..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Departments & Categories</h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure municipal departments and issue categories used across CivicPulse.
          </p>
        </div>
        {activeTab === 'departments' ? (
          <button type="button" onClick={() => openDeptModal()} className="btn-teal text-xs">
            <Plus className="h-4 w-4" />
            Add Department
          </button>
        ) : (
          <button type="button" onClick={() => openCatModal()} className="btn-teal text-xs">
            <Plus className="h-4 w-4" />
            Add Category
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('departments')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            activeTab === 'departments'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-navy-900'
          }`}
        >
          <Building2 className="h-4 w-4" />
          Departments ({departments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            activeTab === 'categories'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-navy-900'
          }`}
        >
          <Tags className="h-4 w-4" />
          Categories ({categories.length})
        </button>
      </div>

      {activeTab === 'departments' ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((d) => (
            <div key={d._id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-navy-900">{d.name}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      d.isActive
                        ? 'bg-teal-50 text-teal-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {d.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-teal-700">{d.contactEmail}</p>
                <p className="mt-2 text-sm text-slate-600">
                  {d.description || 'No description provided.'}
                </p>
              </div>
              <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => openDeptModal(d)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeptDelete(d)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c._id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-navy-900">{c.name}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      c.isActive
                        ? 'bg-teal-50 text-teal-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  {c.description || 'No description provided.'}
                </p>
              </div>
              <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => openCatModal(c)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleCatDelete(c)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Department Modal */}
      <Modal
        isOpen={deptModalOpen}
        onClose={() => setDeptModalOpen(false)}
        title={editingDept ? 'Edit Department' : 'Create Department'}
      >
        <form onSubmit={handleDeptSubmit} className="space-y-4">
          <div>
            <label className="label-text">Department Name *</label>
            <input
              type="text"
              required
              value={deptForm.name}
              onChange={(e) => setDeptForm((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Contact Email *</label>
            <input
              type="email"
              required
              value={deptForm.contactEmail}
              onChange={(e) => setDeptForm((p) => ({ ...p, contactEmail: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={3}
              value={deptForm.description}
              onChange={(e) => setDeptForm((p) => ({ ...p, description: e.target.value }))}
              className="input-field"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={deptForm.isActive}
              onChange={(e) => setDeptForm((p) => ({ ...p, isActive: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-teal-600"
            />
            Department is active
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setDeptModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Department'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Category Modal */}
      <Modal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCat ? 'Edit Category' : 'Create Category'}
      >
        <form onSubmit={handleCatSubmit} className="space-y-4">
          <div>
            <label className="label-text">Category Name *</label>
            <input
              type="text"
              required
              value={catForm.name}
              onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={3}
              value={catForm.description}
              onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Icon Name</label>
            <select
              value={catForm.icon}
              onChange={(e) => setCatForm((p) => ({ ...p, icon: e.target.value }))}
              className="input-field"
            >
              <option value="Construction">Construction (Roads)</option>
              <option value="Trash2">Trash2 (Sanitation)</option>
              <option value="Droplets">Droplets (Water)</option>
              <option value="Lightbulb">Lightbulb (Lighting)</option>
              <option value="Waves">Waves (Drainage)</option>
              <option value="Building2">Building2 (Property)</option>
              <option value="AlertCircle">AlertCircle (Other)</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={catForm.isActive}
              onChange={(e) => setCatForm((p) => ({ ...p, isActive: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-teal-600"
            />
            Category is active
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCatModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
