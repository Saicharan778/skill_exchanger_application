import { useEffect } from "react";
import { Bell, X } from "lucide-react";
import "./NotificationToast.css";

export default function NotificationToast({ notifications, onClose, onClick }) {
  return (
    <div className="notification-toast-container">
      {notifications.map((notification) => (
        <div
          className="notification-toast"
          key={notification._id}
          onClick={() => onClick(notification)}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter") onClick(notification);
          }}
        >
          <div className="notification-toast-icon">
            <Bell size={20} />
          </div>

          <div className="notification-toast-content">
            <h4>{notification.title || "New Notification"}</h4>
            <p>{notification.message}</p>
          </div>

          <button
            className="notification-toast-close"
            onClick={(event) => {
              event.stopPropagation();
              onClose(notification._id);
            }}
            aria-label="Close notification"
          >
            <X size={18} />
          </button>
        </div>
      ))}
    </div>
  );
}
