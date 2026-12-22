import {
  Construction,
  Trash2,
  Droplets,
  Lightbulb,
  Waves,
  Building2,
  AlertCircle,
} from 'lucide-react';

const ICON_MAP = {
  Construction,
  Trash2,
  Droplets,
  Lightbulb,
  Waves,
  Building2,
  AlertCircle,
};

export default function CategoryIcon({ name, className = 'h-5 w-5' }) {
  const Icon = ICON_MAP[name] || AlertCircle;
  return <Icon className={className} />;
}
