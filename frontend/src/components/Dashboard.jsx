import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    window.location.assign("/signin");
  };

  return (
    <main style={{ minHeight: "100vh", padding: 32, fontFamily: "Inter, Arial, sans-serif", background: "#f3f0ff", color: "#24233a" }}>
      <section style={{ maxWidth: 900, margin: "40px auto", padding: 36, background: "#fff", borderRadius: 24, boxShadow: "0 12px 40px rgba(39,48,90,.08)" }}>
        <h1>Welcome to Skill Exchanger{user?.fullName ? `, ${user.fullName}` : ""}!</h1>
        <p style={{ marginTop: 12, color: "#77768b" }}>Your authentication is connected. Replace this temporary page with your existing Skill Exchanger dashboard.</p>
        <button onClick={handleLogout} style={{ marginTop: 24, padding: "12px 22px", border: 0, borderRadius: 10, color: "#fff", background: "linear-gradient(135deg,#7057e8,#3e8edb)", cursor: "pointer" }}>Log out</button>
      </section>
    </main>
  );
}
