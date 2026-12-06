import { useEffect, useMemo, useState } from 'react';
import {
  useNavigate,
  useOutletContext,
  useSearchParams,
} from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  Eye,
  Plus,
  RotateCcw,
  Save,
  Search,
  X,
} from 'lucide-react';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import PageHeader from '../components/PageHeader';
import { MUNICIPAL_WARDS } from '../data/portalConfig';
import { addProperty, getProperties } from '../utils/storage';
import {
  formatCurrencyINR,
  OCCUPANCY_FACTORS,
  PROPERTY_TYPE_MULTIPLIERS,
  ZONE_RATES,
} from '../utils/taxCalculator';
import { validatePropertyForm } from '../utils/validation';

const STATUS_FILTERS = ['All', 'Not Assessed', 'Estimate Saved'];

function createInitialPropertyForm(defaultWard = '') {
  return {
    propertyId: '',
    propertyName: '',
    propertyType: '',
    occupancy: '',
    ward: defaultWard,
    zone: '',
    address: '',
    builtUpAreaSqFt: '',
    plotAreaSqFt: '',
    floors: '',
    buildingAgeYears: '',
  };
}

function StatusIndicator({ status }) {
  if (status === 'Paid') {
    return (
      <span className="ptms-status ptms-status--paid">
        <CheckCircle2 size={15} aria-hidden="true" />
        <span>Paid</span>
      </span>
    );
  }
  if (status === 'Estimate Saved') {
    return (
      <span className="ptms-status ptms-status--partial">
        <Calculator size={15} aria-hidden="true" />
        <span>Estimate Saved</span>
      </span>
    );
  }
  return (
    <span className="ptms-status ptms-status--neutral">
      <Clock size={15} aria-hidden="true" />
      <span>Not Assessed</span>
    </span>
  );
}

export default function PropertiesPage() {
  const { user, refreshNotifications } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [properties, setProperties] = useState(() => getProperties(user?.id));
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const [showAddForm, setShowAddForm] = useState(
    () => searchParams.get('add') === '1'
  );

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setShowAddForm(true);
    }
  }, [searchParams]);
  const [formValues, setFormValues] = useState(() =>
    createInitialPropertyForm(user?.ward || '')
  );
  const [formErrors, setFormErrors] = useState({});
  const [formBanner, setFormBanner] = useState({ type: '', message: '' });

  const filteredProperties = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return properties.filter((prop) => {
      const matchesQuery =
        !query ||
        prop.propertyId.toLowerCase().includes(query) ||
        prop.propertyName.toLowerCase().includes(query) ||
        prop.address.toLowerCase().includes(query) ||
        prop.ward.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'All' || prop.taxStatus === statusFilter;

      const matchesType =
        typeFilter === 'All' || prop.propertyType === typeFilter;

      return matchesQuery && matchesStatus && matchesType;
    });
  }, [properties, searchTerm, statusFilter, typeFilter]);

  function handleResetFilters() {
    setSearchTerm('');
    setStatusFilter('All');
    setTypeFilter('All');
  }

  function handleOpenAddForm() {
    setFormValues(createInitialPropertyForm(user?.ward || ''));
    setFormErrors({});
    setFormBanner({ type: '', message: '' });
    setShowAddForm(true);
  }

  function handleCloseAddForm() {
    setShowAddForm(false);
    setFormErrors({});
    if (searchParams.get('add')) {
      setSearchParams({}, { replace: true });
    }
  }

  function handleFieldChange(event) {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (formBanner.type === 'error') {
      setFormBanner({ type: '', message: '' });
    }
  }

  function handleAddPropertySubmit(event) {
    event.preventDefault();
    const validationErrors = validatePropertyForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      setFormBanner({
        type: 'error',
        message: 'Please complete all required property fields accurately.',
      });
      return;
    }

    const result = addProperty(user?.id, formValues);
    if (!result.ok) {
      setFormBanner({ type: 'error', message: result.error });
      return;
    }

    setProperties(result.properties);
    if (typeof refreshNotifications === 'function') {
      refreshNotifications();
    }
    setShowAddForm(false);
    if (searchParams.get('add')) {
      setSearchParams({}, { replace: true });
    }
    setFormValues(createInitialPropertyForm(user?.ward || ''));
    setFormErrors({});
    setFormBanner({
      type: 'success',
      message: `Property "${result.property.propertyName}" (${result.property.propertyId}) was added to your portfolio.`,
    });
  }

  return (
    <div>
      <PageHeader
        kicker={`Registered Portfolio · ${properties.length} ${
          properties.length === 1 ? 'Property' : 'Properties'
        }`}
        title="My Properties"
        subtitle={`Properties registered under ${
          user?.fullName || 'Citizen'
        } (${user?.citizenId || ''}). Add property records or run local tax estimates.`}
        actions={
          <>
            <Button
              variant="teal"
              icon={showAddForm ? X : Plus}
              onClick={showAddForm ? handleCloseAddForm : handleOpenAddForm}
            >
              {showAddForm ? 'Cancel' : 'Add Property'}
            </Button>
            <Button
              variant="outline"
              icon={Calculator}
              onClick={() => navigate('/assessment')}
            >
              Tax Assessment
            </Button>
          </>
        }
      />

      {formBanner.message && (
        <div
          className={`ptms-alert ptms-alert--spaced ${
            formBanner.type === 'success'
              ? 'ptms-alert--success'
              : 'ptms-alert--error'
          }`}
          role={formBanner.type === 'success' ? 'status' : 'alert'}
          aria-live="polite"
        >
          <span className="ptms-alert__body">
            {formBanner.type === 'success' ? (
              <CheckCircle2 size={18} aria-hidden="true" />
            ) : (
              <AlertCircle size={18} aria-hidden="true" />
            )}
            <span>{formBanner.message}</span>
          </span>
        </div>
      )}

      {showAddForm && (
        <section
          className="ptms-card ptms-card--spaced"
          aria-label="Register a new property"
        >
          <div className="ptms-card-head">
            <div>
              <h2 className="ptms-section-title">Register New Property</h2>
              <p className="ptms-card-head__sub">
                Enter your property details to store them in browser
                localStorage. No tax amount is invented automatically.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={X}
              onClick={handleCloseAddForm}
            >
              Close
            </Button>
          </div>

          <form
            className="ptms-assessment-form"
            onSubmit={handleAddPropertySubmit}
            noValidate
          >
            <div className="ptms-form-grid-2">
              <FormInput
                name="propertyId"
                label="Property / Parcel ID"
                type="text"
                value={formValues.propertyId}
                onChange={handleFieldChange}
                placeholder="Enter Property ID (e.g., PID-2026-001)"
                required
                error={formErrors.propertyId}
              />

              <FormInput
                name="propertyName"
                label="Property Name / Label"
                type="text"
                value={formValues.propertyName}
                onChange={handleFieldChange}
                placeholder="Enter property name or unit label"
                required
                error={formErrors.propertyName}
              />
            </div>

            <div className="ptms-form-grid-2">
              <FormInput
                name="propertyType"
                label="Property Type"
                as="select"
                value={formValues.propertyType}
                onChange={handleFieldChange}
                placeholder="Select property type"
                options={Object.keys(PROPERTY_TYPE_MULTIPLIERS)}
                required
                error={formErrors.propertyType}
              />

              <FormInput
                name="occupancy"
                label="Occupancy Category"
                as="select"
                value={formValues.occupancy}
                onChange={handleFieldChange}
                placeholder="Select occupancy category"
                options={Object.keys(OCCUPANCY_FACTORS)}
                required
                error={formErrors.occupancy}
              />
            </div>

            <div className="ptms-form-grid-2">
              <FormInput
                name="ward"
                label="Municipal Ward"
                as="select"
                value={formValues.ward}
                onChange={handleFieldChange}
                placeholder="Select municipal ward"
                options={MUNICIPAL_WARDS}
                required
                error={formErrors.ward}
              />

              <FormInput
                name="zone"
                label="Municipal Zone"
                as="select"
                value={formValues.zone}
                onChange={handleFieldChange}
                placeholder="Select zone classification"
                options={Object.entries(ZONE_RATES).map(([key, info]) => ({
                  value: key,
                  label: info.label,
                }))}
                required
                error={formErrors.zone}
              />
            </div>

            <FormInput
              name="address"
              label="Full Property Address"
              as="textarea"
              rows={2}
              value={formValues.address}
              onChange={handleFieldChange}
              placeholder="House/Plot No., Street, Locality, City, PIN"
              required
              error={formErrors.address}
            />

            <div className="ptms-form-grid-4">
              <FormInput
                name="builtUpAreaSqFt"
                label="Built-Up Area (sq. ft.)"
                type="number"
                value={formValues.builtUpAreaSqFt}
                onChange={handleFieldChange}
                placeholder="sq. ft."
                required
                error={formErrors.builtUpAreaSqFt}
              />

              <FormInput
                name="plotAreaSqFt"
                label="Plot Area (sq. ft.)"
                type="number"
                value={formValues.plotAreaSqFt}
                onChange={handleFieldChange}
                placeholder="sq. ft."
                required
                error={formErrors.plotAreaSqFt}
              />

              <FormInput
                name="floors"
                label="Number of Floors"
                type="number"
                value={formValues.floors}
                onChange={handleFieldChange}
                placeholder="Floors"
                required
                error={formErrors.floors}
              />

              <FormInput
                name="buildingAgeYears"
                label="Building Age (years)"
                type="number"
                value={formValues.buildingAgeYears}
                onChange={handleFieldChange}
                placeholder="Years"
                required
                error={formErrors.buildingAgeYears}
              />
            </div>

            <div className="ptms-btn-group">
              <Button type="submit" variant="teal" icon={Save}>
                Save Property Record
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleCloseAddForm}
              >
                Cancel
              </Button>
            </div>
          </form>
        </section>
      )}

      {properties.length === 0 ? (
        <section className="ptms-card ptms-empty-card">
          <Building2 size={30} className="ptms-icon-muted" aria-hidden="true" />
          <h2 className="ptms-section-title">No properties registered yet.</h2>
          <p className="ptms-section-desc">
            Add your own residential, mixed-use, or commercial property record
            to view details and calculate a local tax estimate.
          </p>
          {!showAddForm && (
            <Button variant="teal" icon={Plus} onClick={handleOpenAddForm}>
              Add Property
            </Button>
          )}
        </section>
      ) : (
        <>
          {/* Search & Filter Toolbar */}
          <section
            className="ptms-toolbar"
            aria-label="Search and filter properties"
          >
            <div className="ptms-search-box">
              <Search
                size={17}
                className="ptms-search-box__icon"
                aria-hidden="true"
              />
              <input
                type="search"
                className="ptms-search-box__input"
                placeholder="Search by Property ID, name, ward, or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search registered properties"
              />
            </div>

            <div className="ptms-toolbar__filters">
              <div
                className="ptms-segmented"
                role="group"
                aria-label="Filter by status"
              >
                {STATUS_FILTERS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`ptms-segmented__btn ${
                      statusFilter === status
                        ? 'ptms-segmented__btn--active'
                        : ''
                    }`}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <select
                className="ptms-filter-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by property type"
              >
                <option value="All">All Property Types</option>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Mixed-Use">Mixed-Use</option>
              </select>
            </div>
          </section>

          {filteredProperties.length === 0 ? (
            <section className="ptms-card ptms-empty-card">
              <Building2
                size={30}
                className="ptms-icon-muted"
                aria-hidden="true"
              />
              <h2 className="ptms-section-title">
                No Matching Properties Found
              </h2>
              <p className="ptms-section-desc">
                Try adjusting your search query or clearing the active status
                and property type filters.
              </p>
              <Button
                variant="secondary"
                icon={RotateCcw}
                onClick={handleResetFilters}
              >
                Reset All Filters
              </Button>
            </section>
          ) : (
            <section
              className="ptms-property-grid"
              aria-label="Registered property cards"
            >
              {filteredProperties.map((prop) => (
                <article key={prop.propertyId} className="ptms-property-card">
                  <div>
                    <div className="ptms-property-card__header">
                      <div>
                        <div className="ptms-property-card__pid">
                          {prop.propertyId}
                        </div>
                        <h2 className="ptms-property-card__title">
                          {prop.propertyName}
                        </h2>
                      </div>
                      <StatusIndicator status={prop.taxStatus} />
                    </div>

                    <div className="ptms-property-card__meta">
                      {prop.propertyType} · {prop.occupancy} · {prop.zone}
                    </div>

                    <p className="ptms-property-card__address">
                      {prop.address}
                    </p>
                  </div>

                  <div>
                    <div className="ptms-property-card__metrics">
                      <div>
                        <div className="ptms-property-card__metric-label">
                          Built-up Area
                        </div>
                        <div className="ptms-property-card__metric-value">
                          {prop.builtUpAreaSqFt.toLocaleString('en-IN')} sq. ft.
                        </div>
                      </div>
                      <div>
                        <div className="ptms-property-card__metric-label">
                          Local Estimate ({prop.assessmentYear})
                        </div>
                        <div className="ptms-property-card__metric-value">
                          {prop.isEstimate && prop.estimatedAnnualTax !== null
                            ? formatCurrencyINR(prop.estimatedAnnualTax)
                            : 'Not calculated'}
                        </div>
                      </div>
                      <div>
                        <div className="ptms-property-card__metric-label">
                          Pending Dues
                        </div>
                        <div className="ptms-property-card__metric-value">
                          {formatCurrencyINR(prop.pendingDues || 0)}
                        </div>
                      </div>
                      <div>
                        <div className="ptms-property-card__metric-label">
                          Registered On
                        </div>
                        <div className="ptms-property-card__metric-value">
                          {prop.createdAt || 'User entry'}
                        </div>
                      </div>
                    </div>

                    <div className="ptms-property-card__actions">
                      <Button
                        variant="primary"
                        size="sm"
                        icon={Eye}
                        onClick={() =>
                          navigate(`/properties/${prop.propertyId}`)
                        }
                      >
                        View Details
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Calculator}
                        onClick={() =>
                          navigate(`/assessment?propertyId=${prop.propertyId}`)
                        }
                      >
                        Calculate Estimate
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
