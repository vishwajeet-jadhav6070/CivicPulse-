import { PRIORITY_BADGE_STYLES } from '../utils/constants';

export default function PriorityBadge({ priority }) {
  const styles = PRIORITY_BADGE_STYLES[priority] || PRIORITY_BADGE_STYLES.Medium;
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${styles}`}
    >
      {priority}
    </span>
  );
}
