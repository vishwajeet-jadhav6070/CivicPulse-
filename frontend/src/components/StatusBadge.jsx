import { STATUS_BADGE_STYLES } from '../utils/constants';

export default function StatusBadge({ status }) {
  const styles = STATUS_BADGE_STYLES[status] || STATUS_BADGE_STYLES.Submitted;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${styles}`}
    >
      {status}
    </span>
  );
}
