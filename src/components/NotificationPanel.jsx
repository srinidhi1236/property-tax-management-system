import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BellOff,
  Check,
  CheckCircle2,
  Info,
  Trash2,
  X,
} from 'lucide-react';

const TYPE_ICONS = {
  info: Info,
  warning: AlertTriangle,
  success: CheckCircle2,
};

export default function NotificationPanel({
  isOpen,
  onClose,
  notifications = [],
  onMarkRead,
  onMarkAllRead,
  onDismiss,
}) {
  const panelRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        const trigger = event.target.closest('[data-notif-trigger="true"]');
        if (!trigger) {
          onClose();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <section
      ref={panelRef}
      className="ptms-notif-panel"
      aria-label="Citizen notifications and reminders"
    >
      <div className="ptms-notif-panel__header">
        <div>
          <h2 className="ptms-notif-panel__title">
            Notifications ({unreadCount} unread)
          </h2>
        </div>

        <div className="ptms-notif-panel__actions">
          {unreadCount > 0 && (
            <button
              type="button"
              className="ptms-notif-panel__text-btn"
              onClick={onMarkAllRead}
            >
              Mark all read
            </button>
          )}
          <button
            type="button"
            className="ptms-notif-panel__close"
            onClick={onClose}
            aria-label="Close notifications"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="ptms-notif-panel__empty">
          <BellOff size={24} aria-hidden="true" />
          <p>No notifications yet. Activity alerts will appear here.</p>
        </div>
      ) : (
        <div className="ptms-notif-panel__list">
          {notifications.map((item) => {
            const Icon = TYPE_ICONS[item.type] || Info;
            const itemClasses = [
              'ptms-notif-item',
              !item.read ? 'ptms-notif-item--unread' : '',
              item.type ? `ptms-notif-item--${item.type}` : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <article key={item.id} className={itemClasses}>
                <span className="ptms-notif-item__icon" aria-hidden="true">
                  <Icon size={16} />
                </span>
                <div className="ptms-notif-item__body">
                  <h3 className="ptms-notif-item__title">{item.title}</h3>
                  <p className="ptms-notif-item__desc">{item.description}</p>
                  <div className="ptms-notif-item__footer">
                    <span>
                      {item.date} · {item.read ? 'Read' : 'Unread'}
                    </span>
                    <div className="ptms-notif-item__controls">
                      {!item.read && (
                        <button
                          type="button"
                          className="ptms-notif-panel__text-btn"
                          onClick={() => onMarkRead(item.id)}
                          aria-label={`Mark ${item.title} as read`}
                        >
                          <Check size={13} aria-hidden="true" /> Read
                        </button>
                      )}
                      <button
                        type="button"
                        className="ptms-notif-panel__text-btn"
                        onClick={() => onDismiss(item.id)}
                        aria-label={`Dismiss ${item.title}`}
                      >
                        <Trash2 size={13} aria-hidden="true" /> Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="ptms-notif-panel__footer">
        <button
          type="button"
          className="ptms-notif-panel__text-btn"
          onClick={() => {
            onClose();
            navigate('/notifications');
          }}
        >
          View All Notifications
        </button>
      </div>
    </section>
  );
}
