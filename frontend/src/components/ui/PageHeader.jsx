export default function PageHeader({ title, subtitle, breadcrumb }) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
      {breadcrumb && <span className="breadcrumb">{breadcrumb}</span>}
    </div>
  );
}
