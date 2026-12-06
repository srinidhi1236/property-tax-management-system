import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronRight, Menu } from 'lucide-react';
import NotificationPanel from './NotificationPanel';

function getInitials(name) {
  if (!name) return 'CT';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export default function Navbar({
  pageTitle = 'Citizen Overview',
  user,
  notifications = [],
  onOpenSidebar,
  onMarkRead,
  onMarkAllRead,
  onDismissNotification,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <header className="ptms-navbar">
      <div className="ptms-navbar__left">
        <button
          type="button"
          className="ptms-navbar__menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>

        <nav className="ptms-navbar__breadcrumb" aria-label="Breadcrumb">
          <span className="ptms-navbar__breadcrumb-portal">
            Citizen Portal
          </span>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="ptms-navbar__breadcrumb-current">{pageTitle}</span>
        </nav>
      </div>

      <div className="ptms-navbar__actions">
        <div className="ptms-notif-wrapper">
          <button
            type="button"
            data-notif-trigger="true"
            className="ptms-navbar__icon-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label={`Notifications (${unreadCount} unread)`}
            aria-expanded={notifOpen}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="ptms-navbar__badge">{unreadCount}</span>
            )}
          </button>

          <NotificationPanel
            isOpen={notifOpen}
            onClose={() => setNotifOpen(false)}
            notifications={notifications}
            onMarkRead={onMarkRead}
            onMarkAllRead={onMarkAllRead}
            onDismiss={onDismissNotification}
          />
        </div>

        <button
          type="button"
          className="ptms-navbar__user-btn"
          onClick={() => navigate('/profile')}
          aria-label="Open citizen profile"
        >
          <span className="ptms-navbar__user-avatar" aria-hidden="true">
            {getInitials(user?.fullName)}
          </span>
          <span className="ptms-navbar__user-meta">
            <span className="ptms-navbar__user-name">
              {user?.fullName || 'Citizen'}
            </span>
            <span className="ptms-navbar__user-ward">
              {user?.ward || 'Municipal Ward'}
            </span>
          </span>
        </button>
      </div>
    </header>
  );
}
