import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { PORTAL_NAV_GROUPS } from '../data/portalConfig';
import {
  dismissNotification,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  toggleNotificationRead,
} from '../utils/storage';

function resolvePageTitle(pathname) {
  if (pathname.startsWith('/properties/')) {
    return 'Property Details';
  }
  if (pathname.startsWith('/receipts/')) {
    return 'Digital Receipts';
  }
  for (const group of PORTAL_NAV_GROUPS) {
    const match = group.items.find((item) => item.path === pathname);
    if (match) return match.label;
  }
  return 'Dashboard';
}

export default function AppLayout({ user, onUpdateUser, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState(() =>
    getNotifications(user?.id)
  );
  const location = useLocation();

  useEffect(() => {
    setNotifications(getNotifications(user?.id));
  }, [user?.id]);

  const pageTitle = resolvePageTitle(location.pathname);
  const unreadCount = notifications.filter((item) => !item.read).length;

  function refreshNotifications() {
    setNotifications(getNotifications(user?.id));
  }

  function handleMarkRead(id) {
    setNotifications(markNotificationRead(user?.id, id));
  }

  function handleMarkAllRead() {
    setNotifications(markAllNotificationsRead(user?.id));
  }

  function handleDismissNotification(id) {
    setNotifications(dismissNotification(user?.id, id));
  }

  function handleToggleNotificationRead(id) {
    setNotifications(toggleNotificationRead(user?.id, id));
  }

  return (
    <div className="ptms-shell">
      <a href="#main-content" className="ptms-skip-link">
        Skip to main content
      </a>

      <div
        className={`ptms-shell__backdrop ${
          sidebarOpen ? 'ptms-shell__backdrop--visible' : ''
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <Sidebar
        user={user}
        unreadCount={unreadCount}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={onLogout}
      />

      <div className="ptms-shell__main">
        <Navbar
          pageTitle={pageTitle}
          user={user}
          notifications={notifications}
          onOpenSidebar={() => setSidebarOpen(true)}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
          onDismissNotification={handleDismissNotification}
        />

        <main
          id="main-content"
          key={location.pathname}
          className="ptms-shell__content ptms-page-enter"
        >
          <Outlet
            context={{
              user,
              notifications,
              unreadCount,
              refreshNotifications,
              onMarkRead: handleMarkRead,
              onMarkAllRead: handleMarkAllRead,
              onToggleNotificationRead: handleToggleNotificationRead,
              onDismissNotification: handleDismissNotification,
              onUpdateUser,
              onLogout,
            }}
          />
        </main>

        <footer className="ptms-shell__footer">
          <span>
            Property Tax Management System (PTMS) · Municipal Citizen Portal
          </span>
          <span>Citizen Self-Service Portal · Stored Locally in Browser</span>
        </footer>
      </div>
    </div>
  );
}
