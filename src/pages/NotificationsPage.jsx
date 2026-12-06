import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  BellOff,
  Building2,
  Calculator,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  MailOpen,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import Button from '../components/Button';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';

const READ_FILTERS = ['All', 'Unread', 'Read'];
const CATEGORY_OPTIONS = [
  'All Categories',
  'Property Registry',
  'Tax Estimate',
  'Account Update',
  'Payment Confirmation',
];

function resolveCategory(item) {
  if (item.category) return item.category;
  if (item.type === 'success') return 'Account Update';
  if (item.type === 'warning') return 'Tax Estimate';
  return 'Property Registry';
}

function getCategoryIcon(category) {
  if (category === 'Payment Confirmation' || category === 'Account Update') {
    return CheckCircle2;
  }
  if (category === 'Tax Estimate') return Calculator;
  if (category === 'Property Registry') return Building2;
  return Clock;
}

function getCategoryTone(type) {
  if (type === 'success') return 'success';
  if (type === 'warning') return 'warning';
  return 'info';
}

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    onMarkAllRead,
    onToggleNotificationRead,
    onDismissNotification,
  } = useOutletContext();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [readFilter, setReadFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');

  const normalizedNotifications = useMemo(
    () =>
      notifications.map((item) => ({
        ...item,
        resolvedCategory: resolveCategory(item),
      })),
    [notifications]
  );

  const propertyAlertCount = normalizedNotifications.filter(
    (item) => item.resolvedCategory === 'Property Registry'
  ).length;
  const estimateAlertCount = normalizedNotifications.filter(
    (item) => item.resolvedCategory === 'Tax Estimate'
  ).length;
  const accountAlertCount = normalizedNotifications.filter(
    (item) =>
      item.resolvedCategory === 'Account Update' ||
      item.resolvedCategory === 'Payment Confirmation'
  ).length;

  const filteredNotifications = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return normalizedNotifications.filter((item) => {
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        (item.propertyId && item.propertyId.toLowerCase().includes(query));

      const matchesRead =
        readFilter === 'All' ||
        (readFilter === 'Unread' && !item.read) ||
        (readFilter === 'Read' && item.read);

      const matchesCategory =
        categoryFilter === 'All Categories' ||
        item.resolvedCategory === categoryFilter;

      return matchesQuery && matchesRead && matchesCategory;
    });
  }, [normalizedNotifications, searchTerm, readFilter, categoryFilter]);

  function handleClearFilters() {
    setSearchTerm('');
    setReadFilter('All');
    setCategoryFilter('All Categories');
  }

  return (
    <div>
      <PageHeader
        kicker={`Citizen Alerts · ${unreadCount} Unread`}
        title="Notifications & Reminders"
        subtitle="View notifications generated automatically by your property registrations, local tax estimates, and profile updates."
        actions={
          unreadCount > 0 ? (
            <Button
              variant="teal"
              icon={CheckCheck}
              onClick={onMarkAllRead}
            >
              Mark All Read
            </Button>
          ) : null
        }
      />

      <section
        className="ptms-stat-grid"
        aria-label="Notification category counts"
      >
        <StatCard
          label="Total Notifications"
          value={String(normalizedNotifications.length)}
          helper={`${unreadCount} unread · ${
            normalizedNotifications.length - unreadCount
          } read`}
          icon={Bell}
          tone="navy"
          onClick={() => {
            setReadFilter('All');
            setCategoryFilter('All Categories');
          }}
        />
        <StatCard
          label="Property Registry"
          value={String(propertyAlertCount)}
          helper="Registered property alerts"
          icon={Building2}
          tone="teal"
          onClick={() => setCategoryFilter('Property Registry')}
        />
        <StatCard
          label="Tax Estimate Alerts"
          value={String(estimateAlertCount)}
          helper="Saved local tax calculations"
          icon={AlertTriangle}
          tone="warning"
          onClick={() => setCategoryFilter('Tax Estimate')}
        />
        <StatCard
          label="Account & Payment"
          value={String(accountAlertCount)}
          helper="Profile & payment confirmations"
          icon={CheckCircle2}
          tone="success"
          onClick={() => setCategoryFilter('Account Update')}
        />
      </section>

      <section
        className="ptms-toolbar"
        aria-label="Filter and search notifications"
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
            placeholder="Search alerts by title, message, or Property ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search notifications"
          />
        </div>

        <div className="ptms-toolbar__filters">
          <div
            className="ptms-segmented"
            role="group"
            aria-label="Filter by read status"
          >
            {READ_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                className={`ptms-segmented__btn ${
                  readFilter === status ? 'ptms-segmented__btn--active' : ''
                }`}
                onClick={() => setReadFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <select
            className="ptms-filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by alert category"
          >
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </section>

      {filteredNotifications.length === 0 ? (
        <section className="ptms-card ptms-empty-card">
          <BellOff size={30} className="ptms-icon-muted" aria-hidden="true" />
          <h2 className="ptms-section-title">
            {normalizedNotifications.length === 0
              ? 'No Notifications Yet'
              : 'No Matching Notifications'}
          </h2>
          <p className="ptms-section-desc">
            {normalizedNotifications.length === 0
              ? 'Notifications are generated only by your actions, such as registering a property, saving a local tax estimate, or updating your profile.'
              : 'No notifications matched your current search or filter settings.'}
          </p>
          <div className="ptms-btn-group">
            {normalizedNotifications.length > 0 ? (
              <Button
                variant="secondary"
                icon={RotateCcw}
                onClick={handleClearFilters}
              >
                Clear Filters
              </Button>
            ) : (
              <Button
                variant="teal"
                icon={Building2}
                onClick={() => navigate('/properties')}
              >
                Go to My Properties
              </Button>
            )}
          </div>
        </section>
      ) : (
        <section className="ptms-notif-feed" aria-label="Notification list">
          {filteredNotifications.map((item) => {
            const Icon = getCategoryIcon(item.resolvedCategory);
            const tone = getCategoryTone(item.type);

            return (
              <article
                key={item.id}
                className={`ptms-notif-card ${
                  !item.read ? 'ptms-notif-card--unread' : ''
                }`}
              >
                <div
                  className={`ptms-notif-card__icon ptms-notif-card__icon--${tone}`}
                  aria-hidden="true"
                >
                  <Icon size={19} />
                </div>

                <div className="ptms-notif-card__content">
                  <div className="ptms-notif-card__top">
                    <div className="ptms-inline-meta">
                      <span>{item.resolvedCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.date}</span>
                      {item.propertyId && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="mono-id">{item.propertyId}</span>
                        </>
                      )}
                    </div>

                    <span
                      className={`ptms-status ${
                        item.read ? 'ptms-status--paid' : 'ptms-status--partial'
                      }`}
                    >
                      {item.read ? (
                        <>
                          <MailOpen size={14} aria-hidden="true" />
                          <span>Read</span>
                        </>
                      ) : (
                        <>
                          <Bell size={14} aria-hidden="true" />
                          <span>Unread</span>
                        </>
                      )}
                    </span>
                  </div>

                  <h2 className="ptms-notif-card__title">{item.title}</h2>
                  <p className="ptms-notif-card__desc">{item.description}</p>

                  <div className="ptms-notif-card__actions">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={item.read ? Bell : Check}
                      onClick={() => onToggleNotificationRead(item.id)}
                    >
                      {item.read ? 'Mark as Unread' : 'Mark as Read'}
                    </Button>

                    {item.propertyId && (
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={ExternalLink}
                        onClick={() =>
                          navigate(`/properties/${item.propertyId}`)
                        }
                      >
                        Inspect Property
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Trash2}
                      onClick={() => onDismissNotification(item.id)}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
