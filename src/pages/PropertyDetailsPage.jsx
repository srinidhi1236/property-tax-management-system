import { useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  Info,
  Trash2,
} from 'lucide-react';
import Button from '../components/Button';
import PageHeader from '../components/PageHeader';
import { getPropertyById, removeProperty } from '../utils/storage';
import {
  calculatePropertyTax,
  formatCurrencyINR,
  ZONE_RATES,
} from '../utils/taxCalculator';

function StatusIndicator({ status }) {
  if (status === 'Paid') {
    return (
      <span className="ptms-status ptms-status--paid">
        <CheckCircle2 size={16} aria-hidden="true" />
        <span>Paid</span>
      </span>
    );
  }
  if (status === 'Estimate Saved') {
    return (
      <span className="ptms-status ptms-status--partial">
        <Calculator size={16} aria-hidden="true" />
        <span>Estimate Saved</span>
      </span>
    );
  }
  return (
    <span className="ptms-status ptms-status--neutral">
      <Clock size={16} aria-hidden="true" />
      <span>Not Assessed</span>
    </span>
  );
}

export default function PropertyDetailsPage() {
  const { propertyId } = useParams();
  const { user } = useOutletContext();
  const navigate = useNavigate();

  const [confirmRemove, setConfirmRemove] = useState(false);
  const property = getPropertyById(user?.id, propertyId);

  if (!property) {
    return (
      <div>
        <PageHeader
          kicker="Property Registry"
          title="Property Record Not Found"
          subtitle={`No registered property matched identifier "${propertyId}".`}
          actions={
            <Button
              variant="primary"
              icon={ArrowLeft}
              onClick={() => navigate('/properties')}
            >
              Back to My Properties
            </Button>
          }
        />

        <section className="ptms-card ptms-empty-card">
          <Building2 size={30} className="ptms-icon-muted" aria-hidden="true" />
          <h2 className="ptms-section-title">Unable to Locate Property</h2>
          <p className="ptms-section-desc">
            Select a property from your registered property portfolio or add a
            new property record.
          </p>
          <Button variant="teal" onClick={() => navigate('/properties')}>
            View My Properties
          </Button>
        </section>
      </div>
    );
  }

  const ownerName = property.ownerName || user?.fullName || 'Citizen Owner';
  const hasSavedEstimate =
    property.isEstimate && property.estimatedAnnualTax !== null;
  const breakdown = hasSavedEstimate
    ? calculatePropertyTax({
        builtUpAreaSqFt: property.builtUpAreaSqFt,
        zone: property.zone,
        propertyType: property.propertyType,
        occupancy: property.occupancy,
        buildingAgeYears: property.buildingAgeYears,
        applyEarlyRebate: Boolean(property.earlyRebateEligible),
      })
    : null;

  function handleConfirmDelete() {
    removeProperty(user?.id, property.propertyId);
    navigate('/properties', { replace: true });
  }

  return (
    <div>
      <PageHeader
        kicker={`Property Record · ${property.propertyId}`}
        title={property.propertyName}
        subtitle={`${property.propertyType} property located in ${property.ward}`}
        actions={
          <>
            <Button
              variant="outline"
              icon={ArrowLeft}
              onClick={() => navigate('/properties')}
            >
              My Properties
            </Button>
            <Button
              variant="teal"
              icon={Calculator}
              onClick={() =>
                navigate(`/assessment?propertyId=${property.propertyId}`)
              }
            >
              Calculate Local Estimate
            </Button>
          </>
        }
      />

      <div className="ptms-detail-grid">
        {/* Left Column: Identification, Structural Profile, Local Estimate Breakdown */}
        <div className="ptms-detail-stack">
          <section className="ptms-card">
            <h2 className="ptms-section-title">
              Property Identification &amp; Ownership
            </h2>
            <p className="ptms-section-desc">
              Property details submitted by you and saved in browser
              localStorage.
            </p>

            <div className="ptms-kv-list">
              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">Property ID (PID)</div>
                <div className="ptms-kv-item__value mono-id">
                  {property.propertyId}
                </div>
              </div>
              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">Owner Name</div>
                <div className="ptms-kv-item__value">
                  {ownerName} ({user?.citizenId})
                </div>
              </div>
              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">Property Type</div>
                <div className="ptms-kv-item__value">
                  {property.propertyType}
                </div>
              </div>
              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">Occupancy Category</div>
                <div className="ptms-kv-item__value">{property.occupancy}</div>
              </div>
            </div>

            <hr className="ptms-divider" />

            <div className="ptms-kv-item">
              <div className="ptms-kv-item__label">Property Address</div>
              <div className="ptms-kv-item__value">
                {property.address} · {property.ward}
              </div>
            </div>

            <hr className="ptms-divider" />

            <div className="ptms-kv-grid-3">
              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">Built-up Area</div>
                <div className="ptms-kv-item__value tabular-nums">
                  {property.builtUpAreaSqFt.toLocaleString('en-IN')} sq. ft.
                </div>
              </div>
              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">Plot Area</div>
                <div className="ptms-kv-item__value tabular-nums">
                  {property.plotAreaSqFt.toLocaleString('en-IN')} sq. ft.
                </div>
              </div>
              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">Floors / Age</div>
                <div className="ptms-kv-item__value tabular-nums">
                  {property.floors} Floor{property.floors > 1 ? 's' : ''} ·{' '}
                  {property.buildingAgeYears} yrs
                </div>
              </div>
            </div>
          </section>

          <section className="ptms-card">
            <div className="ptms-card-head">
              <div>
                <h2 className="ptms-section-title">
                  Local Tax Estimate ({property.assessmentYear})
                </h2>
                <p className="ptms-card-head__sub">
                  {hasSavedEstimate
                    ? `Estimated locally on ${property.lastAssessedDate} — not an official municipal assessment`
                    : 'No local estimate has been calculated for this property yet'}
                </p>
              </div>
            </div>

            {hasSavedEstimate && breakdown ? (
              <ul className="ptms-ledger-list">
                <li className="ptms-ledger-row">
                  <div>
                    <span className="ptms-ledger-row__label">
                      Zone Classification Rate
                    </span>
                    <span className="ptms-ledger-row__hint">
                      {ZONE_RATES[property.zone]?.label || property.zone}
                    </span>
                  </div>
                  <span className="ptms-ledger-row__value">
                    ₹{breakdown.zoneRate.toFixed(2)} / sq. ft.
                  </span>
                </li>

                <li className="ptms-ledger-row">
                  <div>
                    <span className="ptms-ledger-row__label">
                      Gross Base Estimate
                    </span>
                    <span className="ptms-ledger-row__hint">
                      {breakdown.area.toLocaleString('en-IN')} sq. ft. × ₹
                      {breakdown.zoneRate} × {breakdown.typeMultiplier}× type ×{' '}
                      {breakdown.occupancyFactor}× occupancy
                    </span>
                  </div>
                  <span className="ptms-ledger-row__value">
                    {formatCurrencyINR(breakdown.grossBaseTax)}
                  </span>
                </li>

                <li className="ptms-ledger-row ptms-ledger-row--deduction">
                  <div>
                    <span className="ptms-ledger-row__label">
                      Age Depreciation Rebate
                    </span>
                    <span className="ptms-ledger-row__hint">
                      {Math.round(breakdown.depreciationRate * 100)}% deduction
                      for {property.buildingAgeYears}-year structure
                    </span>
                  </div>
                  <span className="ptms-ledger-row__value">
                    − {formatCurrencyINR(breakdown.depreciationAmount)}
                  </span>
                </li>

                <li className="ptms-ledger-row">
                  <span className="ptms-ledger-row__label">
                    Net Base Estimate
                  </span>
                  <span className="ptms-ledger-row__value">
                    {formatCurrencyINR(breakdown.netBaseTax)}
                  </span>
                </li>

                <li className="ptms-ledger-row">
                  <div>
                    <span className="ptms-ledger-row__label">
                      Civic &amp; Solid Waste Cess (8%)
                    </span>
                    <span className="ptms-ledger-row__hint">
                      Applied on net base estimate
                    </span>
                  </div>
                  <span className="ptms-ledger-row__value">
                    + {formatCurrencyINR(breakdown.civicCess)}
                  </span>
                </li>

                {breakdown.earlyRebateAmount > 0 && (
                  <li className="ptms-ledger-row ptms-ledger-row--deduction">
                    <span className="ptms-ledger-row__label">
                      Prompt Settlement Rebate (5%)
                    </span>
                    <span className="ptms-ledger-row__value">
                      − {formatCurrencyINR(breakdown.earlyRebateAmount)}
                    </span>
                  </li>
                )}

                <li className="ptms-ledger-row ptms-ledger-row--total">
                  <span className="ptms-ledger-row__label">
                    Estimated Annual Tax (Local Estimate)
                  </span>
                  <span className="ptms-ledger-row__value">
                    {formatCurrencyINR(property.estimatedAnnualTax)}
                  </span>
                </li>
              </ul>
            ) : (
              <div className="ptms-empty-inline">
                <Calculator
                  size={26}
                  className="ptms-icon-muted"
                  aria-hidden="true"
                />
                <p className="ptms-empty-inline__title">
                  No assessment estimate saved yet.
                </p>
                <p className="ptms-empty-inline__desc">
                  Use the Tax Assessment calculator to estimate annual tax from
                  your property specifications.
                </p>
                <Button
                  variant="teal"
                  size="sm"
                  icon={Calculator}
                  onClick={() =>
                    navigate(`/assessment?propertyId=${property.propertyId}`)
                  }
                >
                  Open Tax Assessment
                </Button>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Current Tax Status */}
        <div className="ptms-detail-stack">
          <section className="ptms-card">
            <div className="ptms-card-head">
              <div>
                <h2 className="ptms-section-title">Tax &amp; Payment Status</h2>
                <p className="ptms-card-head__sub">
                  Cycle {property.assessmentYear}
                </p>
              </div>
              <StatusIndicator status={property.taxStatus} />
            </div>

            <div className="ptms-kv-list">
              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">Local Estimate</div>
                <div className="ptms-kv-item__value tabular-nums">
                  {hasSavedEstimate
                    ? formatCurrencyINR(property.estimatedAnnualTax)
                    : 'Not calculated'}
                </div>
              </div>
              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">Amount Paid</div>
                <div className="ptms-kv-item__value tabular-nums">
                  {formatCurrencyINR(property.amountPaid || 0)}
                </div>
              </div>
              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">Official Pending Dues</div>
                <div className="ptms-kv-item__value tabular-nums">
                  {formatCurrencyINR(property.pendingDues || 0)}
                </div>
              </div>
              <div className="ptms-kv-item">
                <div className="ptms-kv-item__label">Registered Date</div>
                <div className="ptms-kv-item__value tabular-nums">
                  {property.createdAt || 'User entry'}
                </div>
              </div>
            </div>

            <hr className="ptms-divider" />

            <div className="ptms-alert ptms-alert--info ptms-alert--spaced">
              <span className="ptms-alert__body">
                <Info size={18} aria-hidden="true" />
                <span>
                  Local calculations saved on this property are estimates only
                  and do not create official municipal tax bills or dues.
                </span>
              </span>
            </div>

            <div className="ptms-btn-group">
              <Button
                variant="teal"
                fullWidth
                icon={Calculator}
                onClick={() =>
                  navigate(`/assessment?propertyId=${property.propertyId}`)
                }
              >
                Open in Tax Assessment Calculator
              </Button>
              <Button
                variant="outline"
                fullWidth
                icon={ArrowLeft}
                onClick={() => navigate('/properties')}
              >
                Return to My Properties
              </Button>
            </div>

            <hr className="ptms-divider" />

            {!confirmRemove ? (
              <Button
                variant="ghost"
                size="sm"
                icon={Trash2}
                onClick={() => setConfirmRemove(true)}
              >
                Remove Property Record
              </Button>
            ) : (
              <div className="ptms-alert ptms-alert--warning">
                <span className="ptms-alert__body">
                  <span>
                    Remove <strong>{property.propertyId}</strong> from your
                    local portfolio?
                  </span>
                </span>
                <div className="ptms-btn-group">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={handleConfirmDelete}
                  >
                    Confirm Remove
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirmRemove(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
