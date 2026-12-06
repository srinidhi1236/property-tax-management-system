import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  BellOff,
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  FileCheck2,
  IndianRupee,
  Plus,
  Receipt,
} from 'lucide-react';
import Button from '../components/Button';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import {
  getActivityLog,
  getPayments,
  getProperties,
} from '../utils/storage';
import { formatCurrencyINR } from '../utils/taxCalculator';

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

export default function DashboardPage() {
  const { user, notifications, onMarkAllRead } = useOutletContext();
  const navigate = useNavigate();

  const [properties] = useState(() => getProperties(user?.id));
  const [payments] = useState(() => getPayments(user?.id));
  const [activityLog] = useState(() => getActivityLog(user?.id));

  const totalProperties = properties.length;
  const totalPendingDues = properties.reduce(
    (sum, item) => sum + (item.pendingDues || 0),
    0
  );
  const totalCompletedPayments = payments.reduce(
    (sum, item) => sum + (item.amountPaid || 0),
    0
  );
  const lastPayment = payments[0] || null;
  const unreadNotifications = notifications.filter((item) => !item.read);

  const residentialCount = properties.filter(
    (p) => p.propertyType === 'Residential'
  ).length;
  const nonResidentialCount = totalProperties - residentialCount;

  return (
    <div>
      <PageHeader
        kicker={`${user?.ward || 'Municipal Ward'} · Citizen ID ${
          user?.citizenId || ''
        }`}
        title={`Welcome, ${user?.fullName || 'Citizen'}`}
        subtitle="Monitor your registered properties, pending tax balances, completed payments, and recent portal activity."
        actions={
          <>
            <Button
              variant="outline"
              icon={Plus}
              onClick={() => navigate('/properties?add=1')}
            >
              Add Property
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

      {/* Top KPI Cards */}
      <section className="ptms-stat-grid" aria-label="Property tax summary">
        <StatCard
          label="Total Properties"
          value={String(totalProperties)}
          helper={
            totalProperties === 0
              ? 'No properties registered yet'
              : `${residentialCount} Residential · ${nonResidentialCount} Other`
          }
          icon={Building2}
          tone="navy"
          onClick={() => navigate('/properties')}
        />
        <StatCard
          label="Pending Tax"
          value={formatCurrencyINR(totalPendingDues)}
          helper={
            totalPendingDues === 0
              ? 'No pending tax dues'
              : 'Outstanding municipal dues'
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
          label="Last Payment Information"
          value={
            lastPayment ? formatCurrencyINR(lastPayment.amountPaid) : '₹0'
          }
          helper={
            lastPayment
              ? `${lastPayment.paymentDate} · ${lastPayment.propertyId}`
              : 'No payments recorded'
          }
          icon={FileCheck2}
          tone="success"
          onClick={() => navigate('/history')}
        />
      </section>

      <div className="ptms-dashboard-grid">
        {/* Left Primary Column: Registered Properties + Recent Activity */}
        <div className="ptms-dashboard-col">
          <section className="ptms-card">
            <div className="ptms-card-head">
              <div>
                <h2 className="ptms-section-title">
                  Registered Properties Snapshot
                </h2>
                <p className="ptms-card-head__sub">
                  Properties registered under your citizen account
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                icon={ArrowRight}
                iconPosition="right"
                onClick={() => navigate('/properties')}
              >
                My Properties
              </Button>
            </div>

            {properties.length === 0 ? (
              <div className="ptms-empty-inline">
                <Building2
                  size={28}
                  className="ptms-icon-muted"
                  aria-hidden="true"
                />
                <p className="ptms-empty-inline__title">
                  No properties registered yet.
                </p>
                <p className="ptms-empty-inline__desc">
                  Add a property record to view its parcel summary and run a
                  local tax estimate.
                </p>
                <Button
                  variant="teal"
                  size="sm"
                  icon={Plus}
                  onClick={() => navigate('/properties?add=1')}
                >
                  Add Property
                </Button>
              </div>
            ) : (
              <div className="ptms-table-wrap">
                <table className="ptms-table">
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Type</th>
                      <th className="num">Local Estimate</th>
                      <th className="num">Pending Dues</th>
                      <th>Status</th>
                      <th className="num">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.map((prop) => (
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
                          <div>{prop.propertyType}</div>
                          <div className="ptms-table__sub">{prop.zone}</div>
                        </td>
                        <td className="num">
                          {prop.isEstimate && prop.estimatedAnnualTax !== null
                            ? formatCurrencyINR(prop.estimatedAnnualTax)
                            : '—'}
                        </td>
                        <td className="num">
                          {formatCurrencyINR(prop.pendingDues || 0)}
                        </td>
                        <td>
                          <StatusIndicator status={prop.taxStatus} />
                        </td>
                        <td className="num">
                          <div className="ptms-table__actions">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                navigate(`/properties/${prop.propertyId}`)
                              }
                            >
                              Details
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="ptms-card">
            <div className="ptms-card-head">
              <div>
                <h2 className="ptms-section-title">Recent Activity</h2>
                <p className="ptms-card-head__sub">
                  Actions performed in your citizen portal session
                </p>
              </div>
            </div>

            {activityLog.length === 0 ? (
              <div className="ptms-empty-inline">
                <Clock
                  size={26}
                  className="ptms-icon-muted"
                  aria-hidden="true"
                />
                <p className="ptms-empty-inline__title">No activity yet</p>
                <p className="ptms-empty-inline__desc">
                  Activity appears here when you add a property, save a local
                  tax estimate, or update your profile.
                </p>
              </div>
            ) : (
              <ul className="ptms-activity-list">
                {activityLog.slice(0, 5).map((item) => (
                  <li key={item.id} className="ptms-activity-item">
                    <span
                      className="ptms-activity-item__icon"
                      aria-hidden="true"
                    >
                      {item.category === 'Payment' ? (
                        <Receipt size={16} />
                      ) : item.category === 'Assessment' ? (
                        <Calculator size={16} />
                      ) : item.category === 'Property' ? (
                        <Building2 size={16} />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                    </span>
                    <div className="ptms-activity-item__body">
                      <div className="ptms-activity-item__title">
                        {item.title}
                      </div>
                      <div className="ptms-activity-item__detail">
                        {item.detail}
                      </div>
                      <div className="ptms-activity-item__meta">
                        {item.category} · {item.date}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right Secondary Column: Last Payment Information + Notifications */}
        <div className="ptms-dashboard-col">
          <section className="ptms-card">
            <div className="ptms-card-head">
              <div>
                <h2 className="ptms-section-title">Last Payment Information</h2>
                <p className="ptms-card-head__sub">
                  Most recent recorded payment on your account
                </p>
              </div>
            </div>

            {lastPayment ? (
              <>
                <div className="ptms-payment-highlight">
                  <div>
                    <div className="ptms-payment-highlight__label">
                      {lastPayment.status}
                    </div>
                    <div className="ptms-payment-highlight__amount">
                      {formatCurrencyINR(lastPayment.amountPaid)}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/history')}
                  >
                    View Ledger
                  </Button>
                </div>

                <div className="ptms-payment-summary">
                  <div className="ptms-kv-item">
                    <div className="ptms-kv-item__label">Transaction Ref</div>
                    <div className="ptms-kv-item__value mono-id">
                      {lastPayment.transactionId}
                    </div>
                  </div>
                  <div className="ptms-kv-item">
                    <div className="ptms-kv-item__label">Payment Date</div>
                    <div className="ptms-kv-item__value tabular-nums">
                      {lastPayment.paymentDate}
                    </div>
                  </div>
                  <div className="ptms-kv-item">
                    <div className="ptms-kv-item__label">Property ID</div>
                    <div className="ptms-kv-item__value mono-id">
                      {lastPayment.propertyId}
                    </div>
                  </div>
                  <div className="ptms-kv-item">
                    <div className="ptms-kv-item__label">Payment Mode</div>
                    <div className="ptms-kv-item__value">
                      {lastPayment.paymentMethod}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="ptms-empty-inline">
                <Receipt
                  size={26}
                  className="ptms-icon-muted"
                  aria-hidden="true"
                />
                <p className="ptms-empty-inline__title">
                  No payment records available.
                </p>
                <p className="ptms-empty-inline__desc">
                  Payment details will appear only when a valid payment record
                  exists.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/history')}
                >
                  Open Payment History
                </Button>
              </div>
            )}
          </section>

          <section className="ptms-card">
            <div className="ptms-card-head">
              <div>
                <h2 className="ptms-section-title">Portal Notifications</h2>
                <p className="ptms-card-head__sub">
                  {unreadNotifications.length} unread alert
                  {unreadNotifications.length === 1 ? '' : 's'}
                </p>
              </div>
              <div className="ptms-btn-group">
                {unreadNotifications.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={onMarkAllRead}>
                    Mark Read
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => navigate('/notifications')}
                >
                  All Alerts
                </Button>
              </div>
            </div>

            {notifications.length === 0 ? (
              <div className="ptms-empty-inline">
                <BellOff
                  size={26}
                  className="ptms-icon-muted"
                  aria-hidden="true"
                />
                <p className="ptms-empty-inline__title">
                  No notifications yet.
                </p>
                <p className="ptms-empty-inline__desc">
                  Notifications are generated only from your actions in the
                  portal.
                </p>
              </div>
            ) : (
              <ul className="ptms-reminder-list">
                {notifications.slice(0, 3).map((alert) => (
                  <li key={alert.id} className="ptms-reminder-item">
                    <div className="ptms-reminder-item__top">
                      <span className="ptms-reminder-item__title">
                        {alert.title}
                      </span>
                      <span className="ptms-inline-meta">
                        {alert.read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                    <p className="ptms-reminder-item__desc">
                      {alert.description}
                    </p>
                    <div className="ptms-reminder-item__footer">
                      <span>{alert.date}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
