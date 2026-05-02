import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const StatusBadge = ({ status }: { status: string }) => {
  const colors = {
    uploaded: 'bg-gray-100 text-gray-800',
    processing: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
  };

  const statusColor = colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';

  return (
    <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-medium capitalize', statusColor)}>
      {status}
    </span>
  );
};
