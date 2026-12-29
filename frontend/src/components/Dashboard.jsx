import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest, AUTH_ENDPOINTS } from "../services/api";

export default function Dashboard() {
  const { user, clearSession } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await apiRequest(AUTH_ENDPOINTS.logout, { method: "POST" });
    } catch (error) {
      // Clear the local session even if the optional backend logout request fails.
      console.warn("Backend logout request failed:", error.message);
    } finally {
      clearSession();
      navigate("/signin", { replace: true });
    }
  };

  return (
    <main style={{ minHeight: "100vh", padding: "48px", fontFamily: "Inter, Arial, sans-serif" }}>
      <h1>Welcome to Skill Exchanger{user?.fullName ? `, ${user.fullName}` : ""}!</h1>
      <p>Your authentication is active. Replace this placeholder with your actual dashboard.</p>
      <button onClick={handleLogout} style={{ marginTop: 24, padding: "12px 22px", border: 0, borderRadius: 10, background: "#7057e8", color: "white", cursor: "pointer" }}>Logout</button>
    </main>
  );
}
