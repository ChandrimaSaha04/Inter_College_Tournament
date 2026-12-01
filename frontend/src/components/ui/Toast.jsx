export default function Toast({ message, type = 'success', onClose }) {
  const iconMap = {
    success: 'fa-check-circle',
    error: 'fa-circle-exclamation',
    info: 'fa-info-circle',
  };
  return (
    <div className={`toast toast-${type}`}>
      <i className={`fa-solid ${iconMap[type] || 'fa-info-circle'}`} />
      <span>{message}</span>
      <button onClick={onClose} aria-label="Dismiss">
        <i className="fa-solid fa-times" />
      </button>
    </div>
  );
}
