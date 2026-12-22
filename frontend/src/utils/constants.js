export const COMPLAINT_STATUSES = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
];

export const COMPLAINT_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const STATUS_BADGE_STYLES = {
  Submitted: 'bg-slate-100 text-slate-700 border-slate-200',
  'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
  Assigned: 'bg-blue-50 text-blue-700 border-blue-200',
  'In Progress': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Resolved: 'bg-teal-50 text-teal-700 border-teal-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
};

export const STATUS_COLORS = {
  Submitted: '#64748b',
  'Under Review': '#d97706',
  Assigned: '#2563eb',
  'In Progress': '#4f46e5',
  Resolved: '#0d9488',
  Rejected: '#dc2626',
};

export const PRIORITY_BADGE_STYLES = {
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
  Medium: 'bg-sky-50 text-sky-700 border-sky-200',
  High: 'bg-orange-50 text-orange-700 border-orange-200',
  Urgent: 'bg-red-50 text-red-700 border-red-200',
};

export const FALLBACK_CATEGORIES = [
  {
    name: 'Road & Potholes',
    description: 'Damaged roads, potholes, cracked pavements, and missing speed breakers.',
    icon: 'Construction',
  },
  {
    name: 'Garbage & Sanitation',
    description: 'Uncollected garbage, overflowing bins, illegal dumping, and unsanitary areas.',
    icon: 'Trash2',
  },
  {
    name: 'Water Leakage',
    description: 'Burst pipes, leaking mains, contaminated supply, or water pressure issues.',
    icon: 'Droplets',
  },
  {
    name: 'Streetlights',
    description: 'Broken, flickering, or non-functional streetlights and dark public zones.',
    icon: 'Lightbulb',
  },
  {
    name: 'Drainage & Sewage',
    description: 'Blocked storm drains, overflowing sewage, waterlogging, and open manholes.',
    icon: 'Waves',
  },
  {
    name: 'Public Property Damage',
    description: 'Damaged benches, bus shelters, parks, railings, or municipal signage.',
    icon: 'Building2',
  },
  {
    name: 'Other',
    description: 'Any other local infrastructure or public service issue not listed above.',
    icon: 'AlertCircle',
  },
];
