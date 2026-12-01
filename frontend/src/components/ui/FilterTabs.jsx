export default function FilterTabs({ tabs, active, onChange }) {
  return (
    <div className="filter-tabs">
      {tabs.map((t) => (
        <button
          key={t.value}
          onClick={() => onChange(t.value)}
          className={`filter-tab ${active === t.value ? 'active' : ''}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
