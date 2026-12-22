import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, X, Send, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryService } from '../../services/categoryService';
import { complaintService } from '../../services/complaintService';
import LocationPicker from '../../components/LocationPicker';
import { COMPLAINT_PRIORITIES, FALLBACK_CATEGORIES } from '../../utils/constants';
import { getErrorMessage } from '../../utils/formatters';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function ReportIssuePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [form, setForm] = useState({
    title: '',
    category: FALLBACK_CATEGORIES[0].name,
    description: '',
    address: '',
    priority: 'Medium',
    latitude: '',
    longitude: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    categoryService
      .getAll()
      .then((res) => {
        if (Array.isArray(res?.data) && res.data.length > 0) {
          setCategories(res.data);
          setForm((prev) => ({
            ...prev,
            category: res.data.some((c) => c.name === prev.category)
              ? prev.category
              : res.data[0].name,
          }));
        }
      })
      .catch(() => {
        // Fallback categories remain active
      });
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: 'Only JPEG, PNG, and WebP images are supported.',
      }));
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        image: 'Image size must not exceed 5MB.',
      }));
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: '' }));
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
  };

  const validate = () => {
    const nextErrors = {};
    if (form.title.trim().length < 5) {
      nextErrors.title = 'Title must be at least 5 characters.';
    }
    if (!form.category) {
      nextErrors.category = 'Please select a category.';
    }
    if (form.description.trim().length < 15) {
      nextErrors.description = 'Please provide at least 15 characters describing the issue.';
    }
    if (form.address.trim().length < 5) {
      nextErrors.address = 'Please enter a valid street address or landmark.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the highlighted fields before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title.trim());
      formData.append('category', form.category);
      formData.append('description', form.description.trim());
      formData.append('address', form.address.trim());
      formData.append('priority', form.priority);
      if (form.latitude !== '' && form.longitude !== '') {
        formData.append('latitude', form.latitude);
        formData.append('longitude', form.longitude);
      }
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await complaintService.create(formData);
      toast.success(`Complaint ${res.data.complaintId} submitted!`);
      navigate(`/complaints/${res.data._id}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit complaint.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Report a Public Issue</h1>
        <p className="mt-1 text-sm text-slate-500">
          Provide accurate details, a clear photograph, and location so the municipal team can resolve it faster.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="title" className="label-text">
              Complaint Title *
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Large pothole outside Central Metro Gate 2"
              className="input-field"
              maxLength={120}
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="category" className="label-text">
              Issue Category *
            </label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="input-field"
            >
              {categories.map((c) => (
                <option key={c._id || c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
          </div>

          <div>
            <label htmlFor="priority" className="label-text">
              Suggested Priority
            </label>
            <select
              id="priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className="input-field"
            >
              {COMPLAINT_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className="label-text">
              Detailed Description *
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the severity, how long it has existed, and any safety hazards..."
              className="input-field resize-y"
              maxLength={2000}
            />
            <div className="mt-1 flex items-center justify-between text-xs">
              <span className="text-red-600">{errors.description || ''}</span>
              <span className="text-slate-400">{form.description.length}/2000</span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="address" className="label-text">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-teal-600" />
                Street Address / Landmark *
              </span>
            </label>
            <input
              id="address"
              name="address"
              type="text"
              value={form.address}
              onChange={handleChange}
              placeholder="e.g., 14 Park Street, opposite City Library, Sector 5"
              className="input-field"
              maxLength={300}
            />
            {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address}</p>}
          </div>
        </div>

        {/* Optional Map Picker */}
        <div>
          <span className="label-text">Pin Exact Location (Optional)</span>
          <LocationPicker
            latitude={form.latitude}
            longitude={form.longitude}
            onChange={({ latitude, longitude }) =>
              setForm((prev) => ({ ...prev, latitude, longitude }))
            }
          />
        </div>

        {/* Image Upload with Preview */}
        <div>
          <span className="label-text">Upload Issue Photograph (Optional, max 5MB)</span>
          {previewUrl ? (
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <img
                src={previewUrl}
                alt="Issue preview"
                className="max-h-72 w-full object-cover"
              />
              <button
                type="button"
                onClick={clearImage}
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-navy-900/80 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-navy-900"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition hover:border-teal-500 hover:bg-teal-50/30">
              <UploadCloud className="h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-navy-900">
                Click to upload a photograph
              </p>
              <p className="mt-1 text-xs text-slate-500">JPEG, PNG, or WebP up to 5MB</p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}
          {errors.image && <p className="mt-1.5 text-xs text-red-600">{errors.image}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-teal px-6">
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </div>
      </form>
    </div>
  );
}
