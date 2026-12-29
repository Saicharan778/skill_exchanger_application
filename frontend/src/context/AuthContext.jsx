import { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);
const TOKEN_KEY = "skill_exchanger_token";
const USER_KEY = "skill_exchanger_user";

function readStoredValue(key) {
  return sessionStorage.getItem(key) || localStorage.getItem(key);
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => readStoredValue(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try { return JSON.parse(readStoredValue(USER_KEY) || "null"); }
    catch { return null; }
  });

  const saveSession = (newToken, newUser = null, rememberMe = false) => {
    if (!newToken) throw new Error("The login response did not contain a token.");
    const storage = rememberMe ? localStorage : sessionStorage;
    const otherStorage = rememberMe ? sessionStorage : localStorage;
    storage.setItem(TOKEN_KEY, newToken);
    if (newUser) storage.setItem(USER_KEY, JSON.stringify(newUser));
    else storage.removeItem(USER_KEY);
    otherStorage.removeItem(TOKEN_KEY);
    otherStorage.removeItem(USER_KEY);
    setToken(newToken);
    setUser(newUser);
  };

  const clearSession = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  const value = useMemo(() => ({ token, user, isAuthenticated: Boolean(token), saveSession, clearSession }), [token, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
