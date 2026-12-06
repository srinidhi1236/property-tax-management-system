import { useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function FormInput({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder = '',
  required = false,
  disabled = false,
  error = '',
  hint = '',
  icon: Icon = null,
  as = 'input',
  options = [],
  autoComplete,
  rows = 3,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  const inputClasses = [
    'ptms-field__input',
    Icon ? 'ptms-field__input--with-icon' : '',
    isPassword ? 'ptms-field__input--with-toggle' : '',
    error ? 'ptms-field__input--error' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const fieldId = id || name;

  return (
    <div className="ptms-field">
      {label && (
        <div className="ptms-field__label-row">
          <label htmlFor={fieldId} className="ptms-field__label">
            {label}
            {required && (
              <span className="ptms-field__required" aria-hidden="true">
                *
              </span>
            )}
          </label>
        </div>
      )}

      <div className="ptms-field__control">
        {Icon && (
          <span className="ptms-field__icon" aria-hidden="true">
            <Icon size={17} />
          </span>
        )}

        {as === 'select' ? (
          <select
            id={fieldId}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            disabled={disabled}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${fieldId}-error`
                : hint
                ? `${fieldId}-hint`
                : undefined
            }
            className={inputClasses}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt) => {
              const optionValue = typeof opt === 'string' ? opt : opt.value;
              const optionLabel = typeof opt === 'string' ? opt : opt.label;
              return (
                <option key={optionValue} value={optionValue}>
                  {optionLabel}
                </option>
              );
            })}
          </select>
        ) : as === 'textarea' ? (
          <textarea
            id={fieldId}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            rows={rows}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${fieldId}-error`
                : hint
                ? `${fieldId}-hint`
                : undefined
            }
            className={inputClasses}
          />
        ) : (
          <input
            id={fieldId}
            name={name}
            type={resolvedType}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            autoComplete={autoComplete}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${fieldId}-error`
                : hint
                ? `${fieldId}-hint`
                : undefined
            }
            className={inputClasses}
          />
        )}

        {isPassword && (
          <button
            type="button"
            className="ptms-field__toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>

      {error ? (
        <span id={`${fieldId}-error`} className="ptms-field__error" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{error}</span>
        </span>
      ) : hint ? (
        <span id={`${fieldId}-hint`} className="ptms-field__hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}
