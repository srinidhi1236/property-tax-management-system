import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  FileCheck2,
  Landmark,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import { authenticateCitizen } from '../utils/storage';
import { validateLoginForm } from '../utils/validation';

export default function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [formValues, setFormValues] = useState({
    email: '',
    password: '',
    rememberSession: true,
  });
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (authError) {
      setAuthError('');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateLoginForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const result = authenticateCitizen(formValues.email, formValues.password);
    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    onLoginSuccess(result.user);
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
          <p className="ptms-auth__eyebrow">Citizen Self-Service Access</p>
          <h1 className="ptms-auth__headline">
            Manage your property tax records with clarity and speed.
          </h1>
          <p className="ptms-auth__lead">
            Sign in to add your property details, calculate local tax estimates
            from configured municipal rules, and monitor payment records.
          </p>

          <ul className="ptms-auth__highlights">
            <li className="ptms-auth__highlight">
              <span className="ptms-auth__highlight-icon" aria-hidden="true">
                <Building2 size={18} />
              </span>
              <div>
                <div className="ptms-auth__highlight-title">
                  Centralized Property Portfolio
                </div>
                <div className="ptms-auth__highlight-text">
                  Register and review parcel IDs, built-up dimensions, occupancy
                  types, and ward classifications in one place.
                </div>
              </div>
            </li>

            <li className="ptms-auth__highlight">
              <span className="ptms-auth__highlight-icon" aria-hidden="true">
                <ShieldCheck size={18} />
              </span>
              <div>
                <div className="ptms-auth__highlight-title">
                  Transparent Local Tax Estimator
                </div>
                <div className="ptms-auth__highlight-text">
                  Calculate local property tax estimates clearly using
                  configured zone, property type, occupancy, and age rules.
                </div>
              </div>
            </li>

            <li className="ptms-auth__highlight">
              <span className="ptms-auth__highlight-icon" aria-hidden="true">
                <FileCheck2 size={18} />
              </span>
              <div>
                <div className="ptms-auth__highlight-title">
                  Payment &amp; Receipt Archive
                </div>
                <div className="ptms-auth__highlight-text">
                  Track pending dues, payment history, and receipts tied strictly
                  to valid recorded transactions.
                </div>
              </div>
            </li>
          </ul>
        </div>

        <div className="ptms-auth__aside-footer">
          <span>Citizen-Only Portal · Clean User Data</span>
          <span>Local Browser Persistence</span>
        </div>
      </aside>

      <main className="ptms-auth__main">
        <div className="ptms-auth__card">
          <div className="ptms-auth__card-header">
            <h2 className="ptms-auth__title">Citizen Sign In</h2>
            <p className="ptms-auth__subtitle">
              Enter your registered citizen email and password to access your
              PTMS workspace.
            </p>
          </div>

          {authError && (
            <div
              className="ptms-alert ptms-alert--error ptms-alert--spaced"
              role="alert"
            >
              <span className="ptms-alert__body">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{authError}</span>
              </span>
            </div>
          )}

          <form className="ptms-auth__form" onSubmit={handleSubmit} noValidate>
            <FormInput
              name="email"
              label="Citizen Email Address"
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
              name="password"
              label="Password"
              type="password"
              icon={Lock}
              value={formValues.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              error={errors.password}
            />

            <div className="ptms-auth__row">
              <label className="ptms-auth__checkbox">
                <input
                  type="checkbox"
                  name="rememberSession"
                  checked={formValues.rememberSession}
                  onChange={handleChange}
                />
                <span>Keep me signed in on this browser</span>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              icon={ArrowRight}
              iconPosition="right"
            >
              Sign In to Citizen Portal
            </Button>
          </form>

          <div className="ptms-auth__switch">
            <span>New property owner on PTMS?</span>
            <Link to="/register" className="ptms-auth__switch-link">
              Register Citizen Account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
