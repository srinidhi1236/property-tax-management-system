import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Landmark,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import { MUNICIPAL_WARDS } from '../data/portalConfig';
import { registerCitizenUser } from '../utils/storage';
import { validateRegistrationForm } from '../utils/validation';

export default function RegisterPage({ onRegisterSuccess }) {
  const navigate = useNavigate();
  const [formValues, setFormValues] = useState({
    fullName: '',
    email: '',
    phone: '',
    ward: '',
    address: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateRegistrationForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const result = registerCitizenUser(formValues);
    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    onRegisterSuccess(result.user);
    navigate('/dashboard', { replace: true });
  }

  return (
    <div className="ptms-auth">
      <aside className="ptms-auth__aside">
        <div className="ptms-auth__brand">
          <span className="ptms-auth__brand-icon" aria-hidden="true">
            <Landmark size={24} />
          </span>
          <div>
            <div className="ptms-auth__brand-name">
              Property Tax Management System
            </div>
            <div className="ptms-auth__brand-dept">
              Municipal Revenue &amp; Citizen Services Portal
            </div>
          </div>
        </div>

        <div className="ptms-auth__hero">
          <p className="ptms-auth__eyebrow">Citizen Account Enrollment</p>
          <h1 className="ptms-auth__headline">
            Register once to manage all your municipal property tax services.
          </h1>
          <p className="ptms-auth__lead">
            Create your citizen profile to start with a clean workspace stored
            locally in your browser, ready for your own property records.
          </p>

          <ul className="ptms-auth__highlights">
            <li className="ptms-auth__highlight">
              <span className="ptms-auth__highlight-icon" aria-hidden="true">
                <User size={18} />
              </span>
              <div>
                <div className="ptms-auth__highlight-title">
                  Clean Citizen Workspace
                </div>
                <div className="ptms-auth__highlight-text">
                  New accounts start with zero pre-loaded records so every
                  property and calculation comes strictly from your entries.
                </div>
              </div>
            </li>

            <li className="ptms-auth__highlight">
              <span className="ptms-auth__highlight-icon" aria-hidden="true">
                <Building2 size={18} />
              </span>
              <div>
                <div className="ptms-auth__highlight-title">
                  Ward-Aligned Records
                </div>
                <div className="ptms-auth__highlight-text">
                  Keep your correspondence address and ward updates synchronized
                  across your citizen profile.
                </div>
              </div>
            </li>

            <li className="ptms-auth__highlight">
              <span className="ptms-auth__highlight-icon" aria-hidden="true">
                <ShieldCheck size={18} />
              </span>
              <div>
                <div className="ptms-auth__highlight-title">
                  Local Browser Persistence
                </div>
                <div className="ptms-auth__highlight-text">
                  All user-entered profile and property records are stored
                  locally in your browser via localStorage.
                </div>
              </div>
            </li>
          </ul>
        </div>

        <div className="ptms-auth__aside-footer">
          <span>Citizen-Only Portal · Static Web App</span>
          <span>Browser localStorage Persistence</span>
        </div>
      </aside>

      <main className="ptms-auth__main">
        <div className="ptms-auth__card ptms-auth__card--wide">
          <div className="ptms-auth__card-header">
            <h2 className="ptms-auth__title">Create Citizen Account</h2>
            <p className="ptms-auth__subtitle">
              Complete the property owner enrollment form below to get started.
            </p>
          </div>

          {submitError && (
            <div
              className="ptms-alert ptms-alert--error ptms-alert--spaced"
              role="alert"
            >
              <span className="ptms-alert__body">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{submitError}</span>
              </span>
            </div>
          )}

          <form className="ptms-auth__form" onSubmit={handleSubmit} noValidate>
            <FormInput
              name="fullName"
              label="Property Owner Full Name"
              type="text"
              icon={User}
              value={formValues.fullName}
              onChange={handleChange}
              placeholder="Enter full name"
              autoComplete="name"
              required
              error={errors.fullName}
            />

            <div className="ptms-auth__grid-2">
              <FormInput
                name="email"
                label="Email Address"
                type="email"
                icon={Mail}
                value={formValues.email}
                onChange={handleChange}
                placeholder="name@example.com"
                autoComplete="email"
                required
                error={errors.email}
              />

              <FormInput
                name="phone"
                label="10-Digit Mobile Number"
                type="tel"
                icon={Phone}
                value={formValues.phone}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                autoComplete="tel"
                required
                error={errors.phone}
              />
            </div>

            <FormInput
              name="ward"
              label="Municipal Ward"
              as="select"
              icon={MapPin}
              value={formValues.ward}
              onChange={handleChange}
              placeholder="Select your municipal ward"
              options={MUNICIPAL_WARDS}
              required
              error={errors.ward}
            />

            <FormInput
              name="address"
              label="Correspondence Address"
              as="textarea"
              rows={2}
              value={formValues.address}
              onChange={handleChange}
              placeholder="House/Flat No., Street, Locality, PIN"
              required
              error={errors.address}
            />

            <div className="ptms-auth__grid-2">
              <FormInput
                name="password"
                label="Password"
                type="password"
                icon={Lock}
                value={formValues.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                required
                error={errors.password}
              />

              <FormInput
                name="confirmPassword"
                label="Confirm Password"
                type="password"
                icon={Lock}
                value={formValues.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                autoComplete="new-password"
                required
                error={errors.confirmPassword}
              />
            </div>

            <div>
              <label className="ptms-auth__checkbox">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formValues.acceptTerms}
                  onChange={handleChange}
                />
                <span>
                  I understand that my account and entered property data are
                  stored locally in browser localStorage.
                </span>
              </label>
              {errors.acceptTerms && (
                <div
                  className="ptms-field__error ptms-auth__terms-error"
                  role="alert"
                >
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errors.acceptTerms}</span>
                </div>
              )}
            </div>

            <Button
              type="submit"
              variant="teal"
              size="lg"
              fullWidth
              icon={ArrowRight}
              iconPosition="right"
            >
              Register &amp; Open Portal
            </Button>
          </form>

          <div className="ptms-auth__switch">
            <span>Already registered with PTMS?</span>
            <Link to="/login" className="ptms-auth__switch-link">
              Sign In Here
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
