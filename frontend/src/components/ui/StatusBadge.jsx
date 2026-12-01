export default function StatusBadge({ status }) {
  const badgeMap = {
    'Pending Verification': 'badge-pending-verification',
    Pending: 'badge-pending',
    Verified: 'badge-verified',
    Approved: 'badge-approved',
    Completed: 'badge-completed',
    Rejected: 'badge-rejected',
    Cancelled: 'badge-cancelled',
    Scheduled: 'badge-scheduled',
    Upcoming: 'badge-upcoming',
    'In Progress': 'badge-inprogress',
    Postponed: 'badge-postponed',
    Draft: 'badge-draft',
  };
  const className = `badge ${badgeMap[status] || 'badge-pending'}`;
  return <span className={className}>{status}</span>;
}
