import { useMemo, useState } from 'react';
import {
  useNavigate,
  useOutletContext,
  useSearchParams,
} from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  Info,
  RotateCcw,
  Save,
} from 'lucide-react';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import PageHeader from '../components/PageHeader';
import {
  getProperties,
  savePropertyEstimate,
} from '../utils/storage';
import {
  calculatePropertyTax,
  CIVIC_CESS_RATE,
  EARLY_REBATE_RATE,
  formatCurrencyINR,
  OCCUPANCY_FACTORS,
  PROPERTY_TYPE_MULTIPLIERS,
  ZONE_RATES,
} from '../utils/taxCalculator';

const CUSTOM_ESTIMATE_KEY = '__CUSTOM__';

function buildFormFromProperty(property) {
  if (!property) {
    return {
      assessmentYear: 'FY 2026–27',
      zone: '',
      propertyType: '',
      occupancy: '',
      builtUpAreaSqFt: '',
      buildingAgeYears: '',
      applyEarlyRebate: false,
    };
  }

  return {
    assessmentYear: property.assessmentYear || 'FY 2026–27',
    zone: property.zone || '',
    propertyType: property.propertyType || '',
    occupancy: property.occupancy || '',
    builtUpAreaSqFt:
      property.builtUpAreaSqFt !== undefined &&
      property.builtUpAreaSqFt !== null
        ? String(property.builtUpAreaSqFt)
        : '',
    buildingAgeYears:
      property.buildingAgeYears !== undefined &&
      property.buildingAgeYears !== null
        ? String(property.buildingAgeYears)
        : '',
    applyEarlyRebate: Boolean(property.earlyRebateEligible),
  };
}

export default function AssessmentPage() {
  const { user, refreshNotifications } = useOutletContext();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [properties, setProperties] = useState(() => getProperties(user?.id));

  const initialPropertyParam = searchParams.get('propertyId');
  const matchedInitial = properties.find(
    (item) => item.propertyId === initialPropertyParam
  );

  const [selectedPropertyId, setSelectedPropertyId] = useState(
    matchedInitial ? matchedInitial.propertyId : CUSTOM_ESTIMATE_KEY
  );

  const activeProperty = useMemo(
    () =>
      properties.find((item) => item.propertyId === selectedPropertyId) || null,
    [properties, selectedPropertyId]
  );

  const [formValues, setFormValues] = useState(() =>
    buildFormFromProperty(matchedInitial || null)
  );
  const [errors, setErrors] = useState({});
  const [savedMessage, setSavedMessage] = useState('');

  function handlePropertySelect(event) {
    const nextId = event.target.value;
    setSelectedPropertyId(nextId);
    const nextProp =
      properties.find((item) => item.propertyId === nextId) || null;
    setFormValues(buildFormFromProperty(nextProp));
    setErrors({});
    setSavedMessage('');
  }

  function handleInputChange(event) {
    const { name, value, type, checked } = event.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (savedMessage) {
      setSavedMessage('');
    }
  }

  function validateAssessmentInputs() {
    const nextErrors = {};
    const area = Number(formValues.builtUpAreaSqFt);
    const age = Number(formValues.buildingAgeYears);

    if (!formValues.zone) {
      nextErrors.zone = 'Select a municipal zone.';
    }
    if (!formValues.propertyType) {
      nextErrors.propertyType = 'Select a property type.';
    }
    if (!formValues.occupancy) {
      nextErrors.occupancy = 'Select an occupancy status.';
    }

    if (!formValues.builtUpAreaSqFt || Number.isNaN(area) || area < 100) {
      nextErrors.builtUpAreaSqFt =
        'Enter a valid built-up area of at least 100 sq. ft.';
    } else if (area > 500000) {
      nextErrors.builtUpAreaSqFt =
        'Built-up area must not exceed 500,000 sq. ft.';
    }

    if (
      formValues.buildingAgeYears === '' ||
      Number.isNaN(age) ||
      age < 0 ||
      age > 150
    ) {
      nextErrors.buildingAgeYears =
        'Enter building age between 0 and 150 years.';
    }

    return nextErrors;
  }

  const calculation = useMemo(() => {
    const area = Number(formValues.builtUpAreaSqFt);
    const age = Number(formValues.buildingAgeYears);
    if (
      !formValues.zone ||
      !formValues.propertyType ||
      !formValues.occupancy ||
      !formValues.builtUpAreaSqFt ||
      formValues.buildingAgeYears === '' ||
      Number.isNaN(area) ||
      area < 100 ||
      Number.isNaN(age) ||
      age < 0
    ) {
      return null;
    }

    return calculatePropertyTax({
      builtUpAreaSqFt: area,
      zone: formValues.zone,
      propertyType: formValues.propertyType,
      occupancy: formValues.occupancy,
      buildingAgeYears: age,
      applyEarlyRebate: formValues.applyEarlyRebate,
    });
  }, [formValues]);

  function handleSaveToProperty(event) {
    event.preventDefault();
    const validationErrors = validateAssessmentInputs();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (!activeProperty || !calculation) return;

    const updatedList = savePropertyEstimate(
      user?.id,
      activeProperty.propertyId,
      {
        assessmentYear: formValues.assessmentYear,
        zone: formValues.zone,
        propertyType: formValues.propertyType,
        occupancy: formValues.occupancy,
        builtUpAreaSqFt: Number(formValues.builtUpAreaSqFt),
        buildingAgeYears: Number(formValues.buildingAgeYears),
        earlyRebateEligible: formValues.applyEarlyRebate,
        estimatedAnnualTax: calculation.totalAnnualTax,
      }
    );

    setProperties(updatedList);
    if (typeof refreshNotifications === 'function') {
      refreshNotifications();
    }
    setSavedMessage(
      `Saved local tax estimate (${formatCurrencyINR(
        calculation.totalAnnualTax
      )}) to ${activeProperty.propertyId}. This is an estimate, not an official municipal assessment.`
    );
  }

  function handleResetForm() {
    setFormValues(buildFormFromProperty(activeProperty));
    setErrors({});
    setSavedMessage('');
  }

  const propertySelectOptions = [
    {
      value: CUSTOM_ESTIMATE_KEY,
      label: 'Enter Property Details Manually (Custom Estimate)',
    },
    ...properties.map((prop) => ({
      value: prop.propertyId,
      label: `${prop.propertyId} — ${prop.propertyName}`,
    })),
  ];

  return (
    <div>
      <PageHeader
        kicker="Configured Calculation Rules · Local Estimator"
        title="Property Tax Assessment"
        subtitle="Calculate a local annual property tax estimate only after entering property dimensions, zone, type, occupancy, and age."
        actions={
          <Button
            variant="outline"
            icon={Building2}
            onClick={() => navigate('/properties')}
          >
            My Properties
          </Button>
        }
      />

      <div className="ptms-alert ptms-alert--info ptms-alert--spaced">
        <span className="ptms-alert__body">
          <Info size={18} aria-hidden="true" />
          <span>
            <strong>Estimate Notice:</strong> Calculations shown on this page
            are local estimates based on configured portal rules and are not
            official municipal tax assessments.
          </span>
        </span>
      </div>

      {savedMessage && (
        <div
          className="ptms-alert ptms-alert--success ptms-alert--spaced"
          role="status"
          aria-live="polite"
        >
          <span className="ptms-alert__body">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{savedMessage}</span>
          </span>
          {activeProperty && (
            <Button
              variant="outline"
              size="sm"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() =>
                navigate(`/properties/${activeProperty.propertyId}`)
              }
            >
              View Property Details
            </Button>
          )}
        </div>
      )}

      <div className="ptms-detail-grid">
        {/* Left Column: Assessment Parameters Form */}
        <section className="ptms-card">
          <div className="ptms-card-head">
            <div>
              <h2 className="ptms-section-title">Property Parameters</h2>
              <p className="ptms-card-head__sub">
                Select one of your registered properties or enter property
                details manually to compute an estimate.
              </p>
            </div>
          </div>

          <form
            className="ptms-assessment-form"
            onSubmit={handleSaveToProperty}
            noValidate
          >
            <FormInput
              name="selectedProperty"
              label="Target Property Record"
              as="select"
              value={selectedPropertyId}
              onChange={handlePropertySelect}
              options={propertySelectOptions}
            />

            <div className="ptms-form-grid-2">
              <FormInput
                name="assessmentYear"
                label="Assessment Year"
                as="select"
                value={formValues.assessmentYear}
                onChange={handleInputChange}
                options={['FY 2026–27', 'FY 2025–26']}
              />

              <FormInput
                name="zone"
                label="Municipal Zone"
                as="select"
                value={formValues.zone}
                onChange={handleInputChange}
                placeholder="Select municipal zone"
                options={Object.entries(ZONE_RATES).map(([key, info]) => ({
                  value: key,
                  label: `${info.label} (₹${info.ratePerSqFt}/sq.ft)`,
                }))}
                required
                error={errors.zone}
              />
            </div>

            <div className="ptms-form-grid-2">
              <FormInput
                name="propertyType"
                label="Property Type"
                as="select"
                value={formValues.propertyType}
                onChange={handleInputChange}
                placeholder="Select property type"
                options={Object.entries(PROPERTY_TYPE_MULTIPLIERS).map(
                  ([key, info]) => ({
                    value: key,
                    label: `${info.label} (${info.multiplier}×)`,
                  })
                )}
                required
                error={errors.propertyType}
              />

              <FormInput
                name="occupancy"
                label="Occupancy Status"
                as="select"
                value={formValues.occupancy}
                onChange={handleInputChange}
                placeholder="Select occupancy status"
                options={Object.entries(OCCUPANCY_FACTORS).map(
                  ([key, info]) => ({
                    value: key,
                    label: `${info.label} (${info.factor}×)`,
                  })
                )}
                required
                error={errors.occupancy}
              />
            </div>

            <div className="ptms-form-grid-2">
              <FormInput
                name="builtUpAreaSqFt"
                label="Built-Up Area (sq. ft.)"
                type="number"
                value={formValues.builtUpAreaSqFt}
                onChange={handleInputChange}
                placeholder="Enter built-up area (min 100)"
                required
                error={errors.builtUpAreaSqFt}
              />

              <FormInput
                name="buildingAgeYears"
                label="Building Age (years)"
                type="number"
                value={formValues.buildingAgeYears}
                onChange={handleInputChange}
                placeholder="Enter building age in years"
                required
                error={errors.buildingAgeYears}
              />
            </div>

            <label className="ptms-rebate-box">
              <input
                type="checkbox"
                name="applyEarlyRebate"
                checked={formValues.applyEarlyRebate}
                onChange={handleInputChange}
              />
              <div>
                <div className="ptms-rebate-box__title">
                  Include 5% Prompt Settlement Rebate in Estimate
                </div>
                <div className="ptms-rebate-box__desc">
                  Optional deduction rule applied during local estimation when
                  prompt settlement is assumed.
                </div>
              </div>
            </label>

            <div className="ptms-btn-group">
              {activeProperty && calculation && (
                <Button type="submit" variant="teal" icon={Save}>
                  Save Estimate to {activeProperty.propertyId}
                </Button>
              )}
              <Button
                type="button"
                variant="secondary"
                icon={RotateCcw}
                onClick={handleResetForm}
              >
                Reset Inputs
              </Button>
            </div>
          </form>
        </section>

        {/* Right Column: Local Estimate Breakdown + Configured Rules */}
        <div className="ptms-detail-stack">
          <section className="ptms-card">
            <div className="ptms-card-head">
              <div>
                <h2 className="ptms-section-title">
                  Local Tax Estimate ({formValues.assessmentYear})
                </h2>
                <p className="ptms-card-head__sub">
                  Advisory local calculation only — not an official municipal
                  assessment
                </p>
              </div>
            </div>

            {!calculation ? (
              <div className="ptms-empty-inline">
                <Calculator
                  size={28}
                  className="ptms-icon-muted"
                  aria-hidden="true"
                />
                <p className="ptms-empty-inline__title">
                  Enter Property Details to Calculate Estimate
                </p>
                <p className="ptms-empty-inline__desc">
                  Select zone, property type, and occupancy, and enter built-up
                  area (minimum 100 sq. ft.) and building age to view an
                  itemized local estimate.
                </p>
              </div>
            ) : (
              <ul className="ptms-ledger-list">
                <li className="ptms-ledger-row">
                  <div>
                    <span className="ptms-ledger-row__label">
                      Gross Base Estimate
                    </span>
                    <span className="ptms-ledger-row__hint">
                      {calculation.area.toLocaleString('en-IN')} sq. ft. × ₹
                      {calculation.zoneRate} × {calculation.typeMultiplier}× ×{' '}
                      {calculation.occupancyFactor}×
                    </span>
                  </div>
                  <span className="ptms-ledger-row__value">
                    {formatCurrencyINR(calculation.grossBaseTax)}
                  </span>
                </li>

                <li className="ptms-ledger-row ptms-ledger-row--deduction">
                  <div>
                    <span className="ptms-ledger-row__label">
                      Age Depreciation Rebate
                    </span>
                    <span className="ptms-ledger-row__hint">
                      {Math.round(calculation.depreciationRate * 100)}% slab for{' '}
                      {Number(formValues.buildingAgeYears) || 0} yrs
                    </span>
                  </div>
                  <span className="ptms-ledger-row__value">
                    − {formatCurrencyINR(calculation.depreciationAmount)}
                  </span>
                </li>

                <li className="ptms-ledger-row">
                  <span className="ptms-ledger-row__label">
                    Net Base Estimate
                  </span>
                  <span className="ptms-ledger-row__value">
                    {formatCurrencyINR(calculation.netBaseTax)}
                  </span>
                </li>

                <li className="ptms-ledger-row">
                  <span className="ptms-ledger-row__label">
                    Civic &amp; Solid Waste Cess (
                    {Math.round(CIVIC_CESS_RATE * 100)}%)
                  </span>
                  <span className="ptms-ledger-row__value">
                    + {formatCurrencyINR(calculation.civicCess)}
                  </span>
                </li>

                {formValues.applyEarlyRebate && (
                  <li className="ptms-ledger-row ptms-ledger-row--deduction">
                    <span className="ptms-ledger-row__label">
                      Prompt Settlement Rebate (
                      {Math.round(EARLY_REBATE_RATE * 100)}%)
                    </span>
                    <span className="ptms-ledger-row__value">
                      − {formatCurrencyINR(calculation.earlyRebateAmount)}
                    </span>
                  </li>
                )}

                <li className="ptms-ledger-row ptms-ledger-row--total">
                  <span className="ptms-ledger-row__label">
                    Estimated Annual Tax (Local Estimate)
                  </span>
                  <span className="ptms-ledger-row__value">
                    {formatCurrencyINR(calculation.totalAnnualTax)}
                  </span>
                </li>
              </ul>
            )}
          </section>

          <section className="ptms-card">
            <h2 className="ptms-section-title">
              Configured Estimation Rules
            </h2>
            <p className="ptms-section-desc">
              Tariff parameters used to compute local estimates when property
              inputs are supplied:
            </p>

            <div className="ptms-table-wrap">
              <table className="ptms-table">
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Rule / Slab</th>
                    <th className="num">Factor</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Zone Base Rate</td>
                    <td>Zone A / Zone B / Zone C</td>
                    <td className="num">₹12 / ₹9.50 / ₹7</td>
                  </tr>
                  <tr>
                    <td>Property Type</td>
                    <td>Residential / Mixed / Commercial</td>
                    <td className="num">1.0× / 1.35× / 1.8×</td>
                  </tr>
                  <tr>
                    <td>Occupancy</td>
                    <td>Self / Rented / Vacant</td>
                    <td className="num">1.0× / 1.25× / 0.85×</td>
                  </tr>
                  <tr>
                    <td>Age Depreciation</td>
                    <td>0–5 / 6–15 / 16–30 / &gt;30 yrs</td>
                    <td className="num">0% / 10% / 20% / 30%</td>
                  </tr>
                  <tr>
                    <td>Civic Cess</td>
                    <td>Applied to Net Base Estimate</td>
                    <td className="num">+8%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
