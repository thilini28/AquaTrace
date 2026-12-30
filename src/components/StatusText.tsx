export function statusTone(value: string, onDark = false): string {
  switch (value) {
    case 'Resolved':
    case 'Delivered':
    case 'Available':
    case 'Low':
      return onDark ? 'text-emerald-300' : 'text-emerald-700';
    case 'Critical':
    case 'High':
      return onDark ? 'text-rose-300' : 'text-rose-700';
    case 'In Progress':
    case 'Dispatched':
    case 'Allocated':
    case 'Assigned':
    case 'Under Review':
      return onDark ? 'text-cyan-300' : 'text-sky-700';
    case 'Pending':
    case 'Submitted':
    case 'Medium':
    case 'Maintenance':
    case 'Standard':
    default:
      return onDark ? 'text-amber-300' : 'text-amber-700';
  }
}

export function StatusText({
  value,
  className = '',
  onDark = false,
}: {
  value: string;
  className?: string;
  onDark?: boolean;
}) {
  return (
    <span className={`text-xs font-semibold ${statusTone(value, onDark)} ${className}`}>
      {value}
    </span>
  );
}
