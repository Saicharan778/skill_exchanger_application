
import { useAuth } from "../context/AuthContext";
import AppShell from "./AppShell";
import { HomePage } from "../pages/AppPages";
export default function Dashboard(){ const {user}=useAuth(); return <AppShell><HomePage user={user}/></AppShell>; }
