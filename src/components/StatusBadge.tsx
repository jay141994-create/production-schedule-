import type { StatusValue } from '../types';

const STYLES: Record<StatusValue, string> = {
  'Not Started': 'bg-gray-200 text-gray-700',
  'In Progress': 'bg-yellow-200 text-yellow-800',
  Completed: 'bg-green-200 text-green-800',
};

export default function StatusBadge({ status }: { status: StatusValue }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {status}
    </span>
  );
}
