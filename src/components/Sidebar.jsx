import { NavLink } from 'react-router-dom';
import {
  Bell,
  Building2,
  Calculator,
  Clock,
  CreditCard,
  FileCheck2,
  History,
  Landmark,
  LayoutDashboard,
  LogOut,
  User,
  X,
} from 'lucide-react';
import { PORTAL_NAV_GROUPS } from '../data/portalConfig';

const ICON_MAP = {
  dashboard: LayoutDashboard,
  properties: Building2,
  assessment: Calculator,
  dues: Clock,
  pay: CreditCard,
  history: History,
  receipts: FileCheck2,
  notifications: Bell,
  profile: User,
};

function getInitials(name) {
  if (!name) return 'CT';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export default function Sidebar({
  user,
  unreadCount = 0,
  isOpen = false,
  onClose,
  onLogout,
}) {
  return (
    <aside
      className={`ptms-sidebar ${isOpen ? 'ptms-sidebar--open' : ''}`}
      aria-label="Citizen portal navigation"
    >
      <div className="ptms-sidebar__brand">
        <NavLink
          to="/dashboard"
          className="ptms-sidebar__brand-link"
          onClick={onClose}
        >
          <span className="ptms-sidebar__emblem" aria-hidden="true">
            <Landmark size={19} />
          </span>
          <span className="ptms-sidebar__brand-text">
            <span className="ptms-sidebar__brand-title">PTMS Portal</span>
            <span className="ptms-sidebar__brand-sub">Citizen Tax Services</span>
          </span>
        </NavLink>

        <button
          type="button"
          className="ptms-sidebar__close"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <X size={19} />
        </button>
      </div>

      <nav className="ptms-sidebar__nav">
        {PORTAL_NAV_GROUPS.map((group) => (
          <div key={group.groupLabel}>
            <div className="ptms-sidebar__group-label">{group.groupLabel}</div>
            <ul className="ptms-sidebar__list">
              {group.items.map((item) => {
                const Icon = ICON_MAP[item.iconKey] || LayoutDashboard;
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `ptms-sidebar__link ${
                          isActive ? 'ptms-sidebar__link--active' : ''
                        }`
                      }
                    >
                      <span className="ptms-sidebar__link-main">
                        <Icon size={17} aria-hidden="true" />
                        <span className="ptms-sidebar__link-label">
                          {item.label}
                        </span>
                      </span>
                      {item.iconKey === 'notifications' && unreadCount > 0 && (
                        <span className="ptms-sidebar__count">
                          {unreadCount}
                        </span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="ptms-sidebar__footer">
        {user && (
          <NavLink
            to="/profile"
            onClick={onClose}
            className="ptms-sidebar__citizen"
            aria-label="Open citizen profile"
          >
            <span className="ptms-sidebar__avatar" aria-hidden="true">
              {getInitials(user.fullName)}
            </span>
            <span className="ptms-sidebar__citizen-info">
              <span className="ptms-sidebar__citizen-name">
                {user.fullName}
              </span>
              <span className="ptms-sidebar__citizen-id">{user.citizenId}</span>
            </span>
          </NavLink>
        )}

        <button
          type="button"
          className="ptms-sidebar__logout"
          onClick={onLogout}
        >
          <LogOut size={16} aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
