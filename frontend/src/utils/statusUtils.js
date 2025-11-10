export const STATUS_COLORS = {
  'pending': 'var(--yellow-500)',
  'in-progress': 'var(--blue-500)',
  'completed': 'var(--green-500)'
};

export const STATUS_SEVERITIES = {
  'pending': 'warning',
  'in-progress': 'info',
  'completed': 'success'
};

export const STATUS_LABELS = [
  { label: 'Pending', color: STATUS_COLORS.pending },
  { label: 'In Progress', color: STATUS_COLORS['in-progress'] },
  { label: 'Completed', color: STATUS_COLORS.completed }
];

export const getStatusColor = (status) => STATUS_COLORS[status] || STATUS_COLORS.pending;
export const getStatusSeverity = (status) => STATUS_SEVERITIES[status] || 'info';