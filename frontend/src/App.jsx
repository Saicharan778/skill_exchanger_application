import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
  Outlet,
} from "react-router-dom";

import Signup from "./auth/Signup";
import Signin from "./auth/Signin";
import ForgotPassword from "./auth/ForgotPassword";
import ResetPassword from "./auth/ResetPassword";

import Dashboard from "./components/Dashboard";
import AppShell from "./components/AppShell";
import ProtectedRoute from "./components/ProtectedRoute";

import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";

import LandingPage from "./LandingPage";
import AdminPanel from "./admin/AdminPanel";
import { useAuth } from "./context/AuthContext";

import {
  SkillsPage,
  DiscoverPage,
  MatchingPage,
  RequestsPage,
  MeetingsPage,
  ChatPage,
  ProfilePage,
  ReviewsPage,
  PortfolioPage,
  SettingsPage,
  NotificationsPage,
} from "./pages/AppPages";

import "./App.css";

function Screen({ children }) {
  return <AppShell>{children}</AppShell>;
}

function PublicProfile() {
  const { username } = useParams();

  return (
    <Screen>
      <ProfilePage username={username} />
    </Screen>
  );
}

// Notification provider is mounted only for authenticated routes.
function AdminGuard() {
  const { user, loading, isAuthenticated } = useAuth();
  if (loading) return <div style={{minHeight:"100vh",display:"grid",placeItems:"center"}}>Loading admin console...</div>;
  if (!isAuthenticated) return <Navigate to="/signin" replace />;
  const role = String(user?.role || user?.user?.role || "").toUpperCase();
  return role === "ADMIN" ? <AdminPanel /> : <Navigate to="/dashboard" replace />;
}

function ProtectedAppLayout() {
  return (
    <NotificationProvider>
      <Outlet />
    </NotificationProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<Signin />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Admin routes: role-gated independently from the user workspace */}
          <Route path="/admin/*" element={<AdminGuard />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<ProtectedAppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />

              <Route
                path="/discover"
                element={
                  <Screen>
                    <DiscoverPage />
                  </Screen>
                }
              />

              <Route
                path="/matching"
                element={
                  <Screen>
                    <MatchingPage />
                  </Screen>
                }
              />

              <Route
                path="/my-skills"
                element={
                  <Screen>
                    <SkillsPage type="teach" />
                  </Screen>
                }
              />

              <Route
                path="/learning-goals"
                element={
                  <Screen>
                    <SkillsPage type="learn" />
                  </Screen>
                }
              />

              <Route
                path="/requests"
                element={
                  <Screen>
                    <RequestsPage />
                  </Screen>
                }
              />

              <Route
                path="/notifications"
                element={
                  <Screen>
                    <NotificationsPage />
                  </Screen>
                }
              />

              <Route
                path="/chat"
                element={
                  <Screen>
                    <ChatPage />
                  </Screen>
                }
              />

              <Route
                path="/meetings"
                element={
                  <Screen>
                    <MeetingsPage />
                  </Screen>
                }
              />

              <Route
                path="/profile"
                element={
                  <Screen>
                    <ProfilePage />
                  </Screen>
                }
              />

              <Route path="/profile/:username" element={<PublicProfile />} />

              <Route
                path="/reviews"
                element={
                  <Screen>
                    <ReviewsPage />
                  </Screen>
                }
              />

              <Route
                path="/portfolio"
                element={
                  <Screen>
                    <PortfolioPage />
                  </Screen>
                }
              />

              <Route
                path="/settings"
                element={
                  <Screen>
                    <SettingsPage />
                  </Screen>
                }
              />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
