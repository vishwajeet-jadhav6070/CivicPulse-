const COMPLAINT_STATUSES = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
];

const COMPLAINT_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const DEFAULT_CATEGORIES = [
  {
    name: 'Road & Potholes',
    slug: 'road-potholes',
    description: 'Damaged roads, potholes, cracked pavements, and missing speed breakers.',
    icon: 'Construction',
    isActive: true,
  },
  {
    name: 'Garbage & Sanitation',
    slug: 'garbage-sanitation',
    description: 'Uncollected garbage, overflowing bins, illegal dumping, and unsanitary areas.',
    icon: 'Trash2',
    isActive: true,
  },
  {
    name: 'Water Leakage',
    slug: 'water-leakage',
    description: 'Burst pipes, leaking mains, contaminated supply, or water pressure issues.',
    icon: 'Droplets',
    isActive: true,
  },
  {
    name: 'Streetlights',
    slug: 'streetlights',
    description: 'Broken, flickering, or non-functional streetlights and dark public zones.',
    icon: 'Lightbulb',
    isActive: true,
  },
  {
    name: 'Drainage & Sewage',
    slug: 'drainage-sewage',
    description: 'Blocked storm drains, overflowing sewage, waterlogging, and open manholes.',
    icon: 'Waves',
    isActive: true,
  },
  {
    name: 'Public Property Damage',
    slug: 'public-property-damage',
    description: 'Damaged benches, bus shelters, parks, railings, or municipal signage.',
    icon: 'Building2',
    isActive: true,
  },
  {
    name: 'Other',
    slug: 'other',
    description: 'Any other local infrastructure or public service issue not listed above.',
    icon: 'AlertCircle',
    isActive: true,
  },
];

const DEFAULT_DEPARTMENTS = [
  {
    name: 'Roads & Infrastructure',
    description: 'Handles road repairs, pothole filling, paving, and signage maintenance.',
    contactEmail: 'roads@civicpulse.local',
    isActive: true,
  },
  {
    name: 'Sanitation & Waste Management',
    description: 'Manages waste collection, bin servicing, street sweeping, and illegal dumping.',
    contactEmail: 'sanitation@civicpulse.local',
    isActive: true,
  },
  {
    name: 'Water Supply & Leakage',
    description: 'Resolves pipe leaks, water mains repairs, and public water supply quality.',
    contactEmail: 'water@civicpulse.local',
    isActive: true,
  },
  {
    name: 'Electrical & Street Lighting',
    description: 'Maintains streetlights, public area lighting, and municipal electrical poles.',
    contactEmail: 'electrical@civicpulse.local',
    isActive: true,
  },
  {
    name: 'Drainage & Sewerage',
    description: 'Handles blocked drains, manhole covers, waterlogging, and sewer maintenance.',
    contactEmail: 'drainage@civicpulse.local',
    isActive: true,
  },
  {
    name: 'Public Works & Parks',
    description: 'Oversees repair of parks, benches, bus shelters, and other public property.',
    contactEmail: 'publicworks@civicpulse.local',
    isActive: true,
  },
];

module.exports = {
  COMPLAINT_STATUSES,
  COMPLAINT_PRIORITIES,
  DEFAULT_CATEGORIES,
  DEFAULT_DEPARTMENTS,
};
