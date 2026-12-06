import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Building2,
  Clock,
  CreditCard,
  History,
  IndianRupee,
  Info,
} from 'lucide-react';
import Button from '../components/Button';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { getPayments, getProperties } from '../utils/storage';
import { formatCurrencyINR } from '../utils/taxCalculator';

export default function TaxPaymentPage() {
  const { user } = useOutletContext();
  const navigate = useNavigate();

  const [properties] = useState(() => getProperties(user?.id));
  const [payments] = useState(() => getPayments(user?.id));

  const totalPendingDues = properties.reduce(
    (sum, item) => sum + (item.pendingDues || 0),
    0
  );
  const totalCompletedPayments = payments.reduce(
    (sum, item) => sum + (item.amountPaid || 0),
    0
  );

  return (
    <div>
      <PageHeader
        kicker="Citizen Tax Portal · Payments"
        title="Property Tax Payments"
        subtitle="Review payable municipal dues and recorded tax settlements for your registered properties."
        actions={
          <>
            <Button
              variant="outline"
              icon={History}
              onClick={() => navigate('/history')}
            >
              Payment History
            </Button>
            <Button
              variant="teal"
              icon={Building2}
              onClick={() => navigate('/properties')}
            >
              My Properties
            </Button>
          </>
        }
      />

      <section className="ptms-stat-grid" aria-label="Payment overview">
        <StatCard
          label="Payable Pending Dues"
          value={formatCurrencyINR(totalPendingDues)}
          helper={
            totalPendingDues === 0
              ? 'No pending bills on record'
              : 'Outstanding payable balance'
          }
          icon={Clock}
          tone="warning"
          onClick={() => navigate('/dues')}
        />
        <StatCard
          label="Completed Payments"
          value={formatCurrencyINR(totalCompletedPayments)}
          helper={
            payments.length === 0
              ? 'No payment records available'
              : `${payments.length} recorded payment${
                  payments.length === 1 ? '' : 's'
                }`
          }
          icon={IndianRupee}
          tone="teal"
          onClick={() => navigate('/history')}
        />
        <StatCard
          label="Registered Properties"
          value={String(properties.length)}
          helper={
            properties.length === 0
              ? 'No properties registered yet'
              : 'Properties in portfolio'
          }
          icon={Building2}
          tone="navy"
          onClick={() => navigate('/properties')}
        />
        <StatCard
          label="Payment Records"
          value={String(payments.length)}
          helper="Valid recorded transactions"
          icon={CreditCard}
          tone="success"
          onClick={() => navigate('/history')}
        />
      </section>

      <div className="ptms-alert ptms-alert--info ptms-alert--spaced">
        <span className="ptms-alert__body">
          <Info size={18} aria-hidden="true" />
          <span>
            No real payment gateway is connected to this prototype, and
            simulated or fake payment confirmations are not generated.
          </span>
        </span>
      </div>

      <section className="ptms-card ptms-empty-card">
        <CreditCard size={30} className="ptms-icon-muted" aria-hidden="true" />
        <h2 className="ptms-section-title">No payment records available.</h2>
        <p className="ptms-section-desc">
          There are currently no official municipal tax bills queued for
          payment. You can manage your property records or calculate local tax
          estimates at any time.
        </p>
        <div className="ptms-btn-group">
          <Button
            variant="teal"
            icon={Building2}
            onClick={() => navigate('/properties')}
          >
            Go to My Properties
          </Button>
          <Button
            variant="outline"
            icon={History}
            onClick={() => navigate('/history')}
          >
            View Payment History
          </Button>
        </div>
      </section>
    </div>
  );
}
