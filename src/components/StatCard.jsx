export default function StatCard({
  label,
  value,
  helper = '',
  icon: Icon = null,
  tone = 'navy',
  onClick = null,
}) {
  const toneClass =
    tone && tone !== 'navy' ? `ptms-stat-card--${tone}` : '';
  const classes = ['ptms-stat-card', toneClass].filter(Boolean).join(' ');

  const content = (
    <>
      <div className="ptms-stat-card__top">
        <span className="ptms-stat-card__label">{label}</span>
        {Icon && (
          <span className="ptms-stat-card__icon" aria-hidden="true">
            <Icon size={18} />
          </span>
        )}
      </div>
      <div className="ptms-stat-card__value">{value}</div>
      {helper && <div className="ptms-stat-card__helper">{helper}</div>}
    </>
  );

  if (typeof onClick === 'function') {
    return (
      <button type="button" className={classes} onClick={onClick}>
        {content}
      </button>
    );
  }

  return <article className={classes}>{content}</article>;
}
