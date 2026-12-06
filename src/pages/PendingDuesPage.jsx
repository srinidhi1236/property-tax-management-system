import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  IndianRupee,
  Info,
  Plus,
} from 'lucide-react';
import Button from '../components/Button';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { getProperties } from '../utils/storage';
import { formatCurrencyINR } from '../utils/taxCalculator';

export default function PendingDuesPage() {
  const { user } = useOutletContext();
  const navigate = useNavigate();
  const [properties] = useState(() => getProperties(user?.id));

  const dueProperties = properties.filter((item) => (item.pendingDues || 0) > 0);
  const totalPendingDues = dueProperties.reduce(
    (sum, item) => sum + (item.pendingDues || 0),
    0
  );
  const estimatedCount = properties.filter(
    (item) => item.isEstimate && item.estimatedAnnualTax !== null
  ).length;

  return (
    <div>
      <PageHeader
        kicker="Citizen Tax Ledger · Dues Overview"
        title="Pending Tax Dues"
        subtitle="Review official pending property tax balances across your registered properties."
        actions={
          <>
            <Button
              variant="outline"
              icon={Building2}
              onClick={() => navigate('/properties')}
            >
              My Properties
            </Button>
            <Button
              variant="teal"
              icon={Calculator}
              onClick={() => navigate('/assessment')}
            >
              Tax Assessment
            </Button>
          </>
        }
      />

      <section className="ptms-stat-grid" aria-label="Pending dues summary">
        <StatCard
          label="Total Pending Tax"
          value={formatCurrencyINR(totalPendingDues)}
          helper={
            totalPendingDues === 0
              ? 'No pending municipal dues'
              : `${dueProperties.length} properties with dues`
          }
          icon={IndianRupee}
          tone="warning"
        />
        <StatCard
          label="Registered Properties"
          value={String(properties.length)}
          helper={
            properties.length === 0
              ? 'No properties registered yet'
              : 'Properties in your portfolio'
          }
          icon={Building2}
          tone="navy"
          onClick={() => navigate('/properties')}
        />
        <StatCard
          label="Saved Local Estimates"
          value={String(estimatedCount)}
          helper="Advisory estimates only"
          icon={Calculator}
          tone="teal"
          onClick={() => navigate('/assessment')}
        />
        <StatCard
          label="Properties with Dues"
          value={String(dueProperties.length)}
          helper="Official municipal demand bills"
          icon={Clock}
          tone="success"
        />
      </section>

      <div className="ptms-alert ptms-alert--info ptms-alert--spaced">
        <span className="ptms-alert__body">
          <Info size={18} aria-hidden="true" />
          <span>
            This portal does not invent municipal tax bills or pending dues.
            Local calculations saved in Tax Assessment remain estimates only.
          </span>
        </span>
      </div>

      {properties.length === 0 ? (
        <section className="ptms-card ptms-empty-card">
          <Building2 size={30} className="ptms-icon-muted" aria-hidden="true" />
          <h2 className="ptms-section-title">No properties registered yet.</h2>
          <p className="ptms-section-desc">
            Register a property first to track property details and calculate
            local tax estimates.
          </p>
          <Button
            variant="teal"
            icon={Plus}
            onClick={() => navigate('/properties?add=1')}
          >
            Add Property
          </Button>
        </section>
      ) : dueProperties.length === 0 ? (
        <section className="ptms-card ptms-empty-card">
          <CheckCircle2
            size={30}
            className="ptms-icon-teal"
            aria-hidden="true"
          />
          <h2 className="ptms-section-title">No Pending Tax Dues</h2>
          <p className="ptms-section-desc">
            None of your {properties.length} registered propert
            {properties.length === 1 ? 'y has' : 'ies have'} any pending
            municipal tax dues.
          </p>
          <div className="ptms-btn-group">
            <Button
              variant="outline"
              icon={Building2}
              onClick={() => navigate('/properties')}
            >
              Inspect Properties
            </Button>
            <Button
              variant="teal"
              icon={Calculator}
              onClick={() => navigate('/assessment')}
            >
              Calculate Local Estimate
            </Button>
          </div>
        </section>
      ) : (
        <section className="ptms-card">
          <div className="ptms-table-wrap">
            <table className="ptms-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Ward &amp; Zone</th>
                  <th className="num">Pending Dues</th>
                  <th>Due Date</th>
                  <th className="num">Action</th>
                </tr>
              </thead>
              <tbody>
                {dueProperties.map((prop) => (
                  <tr key={prop.propertyId}>
                    <td>
                      <div className="ptms-table__primary">
                        {prop.propertyName}
                      </div>
                      <div className="ptms-table__sub mono-id">
                        {prop.propertyId}
                      </div>
                    </td>
                    <td>
                      <div>{prop.ward}</div>
                      <div className="ptms-table__sub">{prop.zone}</div>
                    </td>
                    <td className="num ptms-table__num-bold">
                      {formatCurrencyINR(prop.pendingDues)}
                    </td>
                    <td>{prop.dueDate || '—'}</td>
                    <td className="num">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          navigate(`/properties/${prop.propertyId}`)
                        }
                      >
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
