export default function EmptyState({ icon = 'fa-inbox', title, subtitle }) {
  return (
    <div className="empty-state">
      <i className={`fa-solid ${icon}`} />
      <h3>{title}</h3>
      {subtitle && <p className="page-sub">{subtitle}</p>}
    </div>
  );
}
