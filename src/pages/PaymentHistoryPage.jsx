import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  History,
  IndianRupee,
  RotateCcw,
  Search,
} from 'lucide-react';
import Button from '../components/Button';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { getPayments, getProperties } from '../utils/storage';
import { formatCurrencyINR } from '../utils/taxCalculator';

const YEAR_FILTERS = ['All Years', 'FY 2026–27', 'FY 2025–26'];

export default function PaymentHistoryPage() {
  const { user } = useOutletContext();
  const navigate = useNavigate();
  const [payments] = useState(() => getPayments(user?.id));
  const [properties] = useState(() => getProperties(user?.id));

  const [searchTerm, setSearchTerm] = useState('');
  const [yearFilter, setYearFilter] = useState('All Years');
  const [propertyFilter, setPropertyFilter] = useState('All');

  const filteredPayments = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return payments.filter((item) => {
      const matchesQuery =
        !query ||
        item.transactionId.toLowerCase().includes(query) ||
        item.receiptNumber.toLowerCase().includes(query) ||
        item.propertyId.toLowerCase().includes(query) ||
        item.propertyName.toLowerCase().includes(query);

      const matchesYear =
        yearFilter === 'All Years' || item.assessmentYear === yearFilter;

      const matchesProperty =
        propertyFilter === 'All' || item.propertyId === propertyFilter;

      return matchesQuery && matchesYear && matchesProperty;
    });
  }, [payments, searchTerm, yearFilter, propertyFilter]);

  const totalSettledAmount = useMemo(
    () =>
      filteredPayments.reduce((sum, item) => sum + (item.amountPaid || 0), 0),
    [filteredPayments]
  );

  function handleResetFilters() {
    setSearchTerm('');
    setYearFilter('All Years');
    setPropertyFilter('All');
  }

  return (
    <div>
      <PageHeader
        kicker="Citizen Ledger · Payment Archive"
        title="Payment History"
        subtitle="Review valid recorded property tax payments under your citizen account and inspect associated receipts."
        actions={
          <Button
            variant="outline"
            icon={Clock}
            onClick={() => navigate('/dues')}
          >
            Pending Tax Dues
          </Button>
        }
      />

      <section className="ptms-stat-grid" aria-label="Payment history summary">
        <StatCard
          label="Recorded Transactions"
          value={String(filteredPayments.length)}
          helper={
            payments.length === 0
              ? 'No payment records available'
              : `Out of ${payments.length} total records`
          }
          icon={History}
          tone="navy"
        />
        <StatCard
          label="Completed Payments"
          value={formatCurrencyINR(totalSettledAmount)}
          helper={
            payments.length === 0
              ? 'No payments recorded'
              : 'Cumulative recorded payments'
          }
          icon={IndianRupee}
          tone="teal"
        />
        <StatCard
          label="Latest Payment Date"
          value={payments[0]?.paymentDate || '—'}
          helper={payments[0]?.transactionId || 'No transactions'}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Receipts Available"
          value={String(payments.length)}
          helper={
            payments.length === 0
              ? 'Requires a valid payment record'
              : 'Printable & downloadable'
          }
          icon={FileCheck2}
          tone="navy"
          onClick={() => navigate('/receipts')}
        />
      </section>

      {payments.length === 0 ? (
        <section className="ptms-card ptms-empty-card">
          <History size={30} className="ptms-icon-muted" aria-hidden="true" />
          <h2 className="ptms-section-title">No payment records available.</h2>
          <p className="ptms-section-desc">
            No property tax payments have been recorded under this citizen
            account.
          </p>
          <div className="ptms-btn-group">
            <Button
              variant="teal"
              icon={Building2}
              onClick={() => navigate('/properties')}
            >
              My Properties
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
            >
              Return to Dashboard
            </Button>
          </div>
        </section>
      ) : (
        <>
          <section
            className="ptms-toolbar"
            aria-label="Search and filter payment history"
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
                placeholder="Search by Transaction ID, Receipt No., or Property ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search payment history"
              />
            </div>

            <div className="ptms-toolbar__filters">
              <div
                className="ptms-segmented"
                role="group"
                aria-label="Filter by assessment year"
              >
                {YEAR_FILTERS.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    className={`ptms-segmented__btn ${
                      yearFilter === yr ? 'ptms-segmented__btn--active' : ''
                    }`}
                    onClick={() => setYearFilter(yr)}
                  >
                    {yr}
                  </button>
                ))}
              </div>

              <select
                className="ptms-filter-select"
                value={propertyFilter}
                onChange={(e) => setPropertyFilter(e.target.value)}
                aria-label="Filter by property"
              >
                <option value="All">All Properties</option>
                {properties.map((prop) => (
                  <option key={prop.propertyId} value={prop.propertyId}>
                    {prop.propertyId} — {prop.propertyName}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {filteredPayments.length === 0 ? (
            <section className="ptms-card ptms-empty-card">
              <History
                size={30}
                className="ptms-icon-muted"
                aria-hidden="true"
              />
              <h2 className="ptms-section-title">No Matching Transactions</h2>
              <p className="ptms-section-desc">
                Adjust your search keywords or reset the assessment year and
                property filters.
              </p>
              <Button
                variant="secondary"
                icon={RotateCcw}
                onClick={handleResetFilters}
              >
                Reset Filters
              </Button>
            </section>
          ) : (
            <section className="ptms-card">
              <div className="ptms-table-wrap">
                <table className="ptms-table">
                  <thead>
                    <tr>
                      <th>Transaction ID</th>
                      <th>Property ID</th>
                      <th>Payment Date</th>
                      <th>Method &amp; Year</th>
                      <th className="num">Amount</th>
                      <th>Payment Status</th>
                      <th className="num">Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map((txn) => (
                      <tr key={txn.transactionId}>
                        <td>
                          <div className="ptms-table__primary mono-id">
                            {txn.transactionId}
                          </div>
                          <div className="ptms-table__sub mono-id">
                            {txn.receiptNumber}
                          </div>
                        </td>
                        <td>
                          <div className="ptms-table__primary mono-id">
                            {txn.propertyId}
                          </div>
                          <div className="ptms-table__sub">
                            {txn.propertyName}
                          </div>
                        </td>
                        <td className="tabular-nums">{txn.paymentDate}</td>
                        <td>
                          <div>{txn.paymentMethod}</div>
                          <div className="ptms-table__sub">
                            {txn.assessmentYear}
                          </div>
                        </td>
                        <td className="num ptms-table__num-bold">
                          {formatCurrencyINR(txn.amountPaid)}
                        </td>
                        <td>
                          <span className="ptms-status ptms-status--paid">
                            <CheckCircle2 size={15} aria-hidden="true" />
                            <span>{txn.status}</span>
                          </span>
                        </td>
                        <td className="num">
                          <Button
                            variant="outline"
                            size="sm"
                            icon={FileCheck2}
                            onClick={() =>
                              navigate(`/receipts/${txn.receiptNumber}`)
                            }
                          >
                            Receipt
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
