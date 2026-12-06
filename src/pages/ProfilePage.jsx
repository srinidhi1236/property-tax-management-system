import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Edit3,
  LayoutDashboard,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import PageHeader from '../components/PageHeader';
import { MUNICIPAL_WARDS } from '../data/portalConfig';
import { updateCitizenProfile } from '../utils/storage';
import { validateProfileForm } from '../utils/validation';

function getInitials(name) {
  if (!name) return 'CT';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export default function ProfilePage() {
  const { user, onUpdateUser, refreshNotifications } = useOutletContext();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState(() => ({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    ward: user?.ward || '',
    address: user?.address || '',
  }));
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  function handleStartEdit() {
    setFormValues({
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      ward: user?.ward || '',
      address: user?.address || '',
    });
    setErrors({});
    setFeedback({ type: '', message: '' });
    setIsEditing(true);
  }

  function handleCancelEdit() {
    setFormValues({
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      ward: user?.ward || '',
      address: user?.address || '',
    });
    setErrors({});
    setIsEditing(false);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (feedback.message) {
      setFeedback({ type: '', message: '' });
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateProfileForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFeedback({
        type: 'error',
        message: 'Please correct the highlighted profile fields before saving.',
      });
      return;
    }

    const result = updateCitizenProfile(user.id, formValues);
    if (!result.ok) {
      setFeedback({ type: 'error', message: result.error });
      return;
    }

    onUpdateUser(result.user);
    if (typeof refreshNotifications === 'function') {
      refreshNotifications();
    }
    setIsEditing(false);
    setErrors({});
    setFeedback({
      type: 'success',
      message:
        'Your citizen profile changes have been saved to browser localStorage.',
    });
  }

  return (
    <div>
      <PageHeader
        kicker={`Citizen Account · ${user?.citizenId || ''}`}
        title="User Profile"
        subtitle="Manage your personal citizen contact details, municipal ward assignment, and correspondence address."
        actions={
          !isEditing ? (
            <Button variant="teal" icon={Edit3} onClick={handleStartEdit}>
              Edit Profile
            </Button>
          ) : (
            <Button variant="secondary" icon={X} onClick={handleCancelEdit}>
              Cancel Editing
            </Button>
          )
        }
      />

      {feedback.message && (
        <div
          className={`ptms-alert ptms-alert--spaced ${
            feedback.type === 'success'
              ? 'ptms-alert--success'
              : 'ptms-alert--error'
          }`}
          role={feedback.type === 'success' ? 'status' : 'alert'}
          aria-live="polite"
        >
          <span className="ptms-alert__body">
            {feedback.type === 'success' ? (
              <CheckCircle2 size={18} aria-hidden="true" />
            ) : (
              <AlertCircle size={18} aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </span>
        </div>
      )}

      <div className="ptms-profile-grid">
        {/* Left Primary Card: Citizen Details / Edit Form */}
        <section className="ptms-card">
          <div className="ptms-profile-banner">
            <span className="ptms-profile-banner__avatar" aria-hidden="true">
              {getInitials(isEditing ? formValues.fullName : user?.fullName)}
            </span>
            <div>
              <h2 className="ptms-profile-banner__name">
                {user?.fullName || 'Citizen'}
              </h2>
              <div className="ptms-inline-meta">
                <span className="mono-id">{user?.citizenId}</span>
                <span aria-hidden="true">·</span>
                <span>{user?.ward}</span>
                <span aria-hidden="true">·</span>
                <span>Registered {user?.registeredAt}</span>
              </div>
            </div>
          </div>

          <hr className="ptms-divider" />

          {isEditing ? (
            <form
              className="ptms-profile-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <FormInput
                name="fullName"
                label="Full Name"
                type="text"
                icon={User}
                value={formValues.fullName}
                onChange={handleChange}
                placeholder="Enter your full legal name"
                required
                error={errors.fullName}
              />

              <div className="ptms-form-grid-2">
                <FormInput
                  name="email"
                  label="Email Address"
                  type="email"
                  icon={Mail}
                  value={formValues.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  required
                  error={errors.email}
                />

                <FormInput
                  name="phone"
                  label="Mobile Number (10 digits)"
                  type="tel"
                  icon={Phone}
                  value={formValues.phone}
                  onChange={handleChange}
                  placeholder="9845012345"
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
                options={MUNICIPAL_WARDS}
                required
                error={errors.ward}
              />

              <FormInput
                name="address"
                label="Correspondence Address"
                as="textarea"
                rows={3}
                value={formValues.address}
                onChange={handleChange}
                placeholder="House/Flat No., Street, Locality, PIN"
                required
                error={errors.address}
              />

              <div className="ptms-btn-group">
                <Button type="submit" variant="teal" icon={Save}>
                  Save Profile Changes
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  icon={X}
                  onClick={handleCancelEdit}
                >
                  Discard Changes
                </Button>
              </div>
            </form>
          ) : (
            <div>
              <div className="ptms-card-head">
                <div>
                  <h3 className="ptms-section-title">
                    Registered Citizen Details
                  </h3>
                  <p className="ptms-card-head__sub">
                    Click Edit Profile to update your name, email, mobile
                    number, or address.
                  </p>
                </div>
              </div>

              <div className="ptms-kv-list">
                <div className="ptms-kv-item">
                  <div className="ptms-kv-item__label">Full Name</div>
                  <div className="ptms-kv-item__value">{user?.fullName}</div>
                </div>
                <div className="ptms-kv-item">
                  <div className="ptms-kv-item__label">Email Address</div>
                  <div className="ptms-kv-item__value">{user?.email}</div>
                </div>
                <div className="ptms-kv-item">
                  <div className="ptms-kv-item__label">Mobile Number</div>
                  <div className="ptms-kv-item__value tabular-nums">
                    {user?.phone}
                  </div>
                </div>
                <div className="ptms-kv-item">
                  <div className="ptms-kv-item__label">Municipal Ward</div>
                  <div className="ptms-kv-item__value">{user?.ward}</div>
                </div>
              </div>

              <hr className="ptms-divider" />

              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">
                  Correspondence Address
                </div>
                <div className="ptms-kv-item__value">{user?.address}</div>
              </div>

              <hr className="ptms-divider" />

              <div className="ptms-btn-group">
                <Button variant="teal" icon={Edit3} onClick={handleStartEdit}>
                  Edit Contact Details
                </Button>
              </div>
            </div>
          )}
        </section>

        {/* Right Secondary Column: Account Summary & Storage Notice */}
        <div className="ptms-detail-stack">
          <section className="ptms-card">
            <h3 className="ptms-section-title">Account Summary</h3>
            <p className="ptms-section-desc">
              Municipal citizen identification linked to your property records.
            </p>

            <ul className="ptms-ledger-list">
              <li className="ptms-ledger-row">
                <span className="ptms-ledger-row__label">Citizen ID</span>
                <span className="ptms-ledger-row__value mono-id">
                  {user?.citizenId}
                </span>
              </li>
              <li className="ptms-ledger-row">
                <span className="ptms-ledger-row__label">Enrollment Date</span>
                <span className="ptms-ledger-row__value tabular-nums">
                  {user?.registeredAt}
                </span>
              </li>
              <li className="ptms-ledger-row">
                <span className="ptms-ledger-row__label">Portal Role</span>
                <span className="ptms-ledger-row__value">
                  Citizen / Property Owner
                </span>
              </li>
              <li className="ptms-ledger-row">
                <span className="ptms-ledger-row__label">Data Storage</span>
                <span className="ptms-ledger-row__value">
                  Browser localStorage
                </span>
              </li>
            </ul>

            <hr className="ptms-divider" />

            <div className="ptms-btn-group">
              <Button
                variant="outline"
                size="sm"
                icon={LayoutDashboard}
                onClick={() => navigate('/dashboard')}
              >
                Dashboard
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={Building2}
                onClick={() => navigate('/properties')}
              >
                My Properties
              </Button>
            </div>
          </section>

          <section className="ptms-card">
            <div className="ptms-alert ptms-alert--info">
              <span className="ptms-alert__body">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>
                  Updates made here persist locally in your browser via
                  localStorage and automatically update your citizen greeting
                  and property owner records across PTMS.
                </span>
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
