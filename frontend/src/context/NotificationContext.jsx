import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

import { connectSocket } from "../services/socket";
import NotificationToast from "../components/NotificationToast";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const navigate = useNavigate();

  const [toasts, setToasts] = useState([]);
  const [latestNotification, setLatestNotification] = useState(null);

  const timers = useRef(new Map());

  // Remove a popup notification
  const removeToast = useCallback((id) => {
    const notificationId = String(id);

    setToasts((current) =>
      current.filter((item) => String(item._id) !== notificationId),
    );

    const timer = timers.current.get(notificationId);

    if (timer) {
      clearTimeout(timer);
      timers.current.delete(notificationId);
    }
  }, []);

  // Display a popup for 5 seconds
  const showToast = useCallback(
    (notification) => {
      if (!notification?._id) return;

      const id = String(notification._id);

      setToasts((current) => {
        const alreadyExists = current.some((item) => String(item._id) === id);

        if (alreadyExists) return current;

        return [...current, notification];
      });

      // Clear an existing timer for this notification
      const previousTimer = timers.current.get(id);

      if (previousTimer) {
        clearTimeout(previousTimer);
      }

      const timer = setTimeout(() => {
        removeToast(id);
      }, 5000);

      timers.current.set(id, timer);
    },
    [removeToast],
  );

  // Listen for real-time notifications from the backend
  useEffect(() => {
    const socket = connectSocket();

    if (!socket) return;

    const handleNotification = (notification) => {
      if (!notification?._id) return;

      // Make the notification available to NotificationsPage
      setLatestNotification(notification);

      // Display the popup
      showToast(notification);
    };

    socket.on("new_notification", handleNotification);

    return () => {
      socket.off("new_notification", handleNotification);
    };
  }, [showToast]);

  // Clear all timers when the provider unmounts
  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => clearTimeout(timer));
      timers.current.clear();
    };
  }, []);

  // Navigate based on notification type
  const handleToastClick = (notification) => {
    removeToast(notification._id);

    const type = String(notification.type || "").toLowerCase();

    if (type.includes("message")) {
      navigate("/chat");
    } else if (
      type.includes("request") ||
      type.includes("accepted") ||
      type.includes("rejected")
    ) {
      navigate("/requests");
    } else if (type.includes("session") || type.includes("meeting")) {
      navigate("/meetings");
    } else if (type.includes("review")) {
      navigate("/reviews");
    } else {
      navigate("/notifications");
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        showToast,
        latestNotification,
      }}
    >
      {children}

      <NotificationToast
        notifications={toasts}
        onClose={removeToast}
        onClick={handleToastClick}
      />
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider",
    );
  }

  return context;
}
