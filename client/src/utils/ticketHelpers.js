export const STATUS_CONFIG = {
  OPEN: {
    label: 'Open',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-500',
  },
  ASSIGNED: {
    label: 'Assigned',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-500',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  RESOLVED: {
    label: 'Resolved',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  CLOSED: {
    label: 'Closed',
    badgeClass: 'bg-slate-200/70 text-slate-700 border-slate-300',
    dotClass: 'bg-slate-500',
  },
};

export const PRIORITY_CONFIG = {
  CRITICAL: {
    label: 'Critical',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-600',
    barClass: 'bg-rose-500',
  },
  HIGH: {
    label: 'High',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    dotClass: 'bg-orange-500',
    barClass: 'bg-orange-500',
  },
  MEDIUM: {
    label: 'Medium',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    barClass: 'bg-amber-400',
  },
  LOW: {
    label: 'Low',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    barClass: 'bg-emerald-500',
  },
};

export const CATEGORY_CONFIG = {
  IT_SUPPORT: {
    label: 'IT Support',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  FACILITIES: {
    label: 'Facilities',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  HR: {
    label: 'HR',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  OTHER: {
    label: 'Other',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export const ROLE_CONFIG = {
  MANAGER: {
    label: 'Manager',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  TECHNICAL: {
    label: 'Technical',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  EMPLOYEE: {
    label: 'Employee',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export const TICKET_WORKFLOW_STEPS = [
  { key: 'OPEN', label: 'Open' },
  { key: 'ASSIGNED', label: 'Assigned' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'RESOLVED', label: 'Resolved' },
  { key: 'CLOSED', label: 'Closed' },
];

export function formatRelativeTime(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  const now = new Date();
  const diffSeconds = Math.floor((now - date) / 1000);

  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatFullDate(dateInput) {
  if (!dateInput) return '—';
  return new Date(dateInput).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(nameOrEmail) {
  if (!nameOrEmail) return 'U';
  const clean = nameOrEmail.split('@')[0].trim();
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}
