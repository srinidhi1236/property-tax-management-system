export default function PageHeader({
  kicker = '',
  title,
  subtitle = '',
  actions = null,
}) {
  return (
    <header className="ptms-page-header">
      <div>
        {kicker && <p className="ptms-page-header__kicker">{kicker}</p>}
        <h1 className="ptms-page-header__title">{title}</h1>
        {subtitle && <p className="ptms-page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="ptms-page-header__actions">{actions}</div>}
    </header>
  );
}
