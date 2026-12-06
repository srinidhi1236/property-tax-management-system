import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon: Icon = null,
  iconPosition = 'left',
  isLoading = false,
  disabled = false,
  className = '',
  onClick,
  ...rest
}) {
  const isDisabled = disabled || isLoading;
  const classes = [
    'ptms-btn',
    `ptms-btn--${variant}`,
    `ptms-btn--${size}`,
    fullWidth ? 'ptms-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      onClick={onClick}
      {...rest}
    >
      {isLoading ? (
        <Loader2
          size={17}
          className="ptms-btn__spinner"
          aria-hidden="true"
        />
      ) : (
        Icon &&
        iconPosition === 'left' && <Icon size={17} aria-hidden="true" />
      )}
      <span>{children}</span>
      {!isLoading && Icon && iconPosition === 'right' && (
        <Icon size={17} aria-hidden="true" />
      )}
    </button>
  );
}
