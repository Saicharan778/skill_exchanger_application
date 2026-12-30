import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authApi, setAccessToken } from "../services/api";
import { disconnectSocket } from "../services/socket";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const establishSession = useCallback((data) => {
    if (!data?.accessToken) {
      throw new Error("The server did not return an access token.");
    }
    setAccessToken(data.accessToken);
    if (data.user) setUser(data.user);
    return data.user;
  }, []);

  const signIn = useCallback(
    async (email, password) => {
      const data = await authApi.login({ email, password });
      establishSession(data);
      return data.user;
    },
    [establishSession],
  );

  const signInWithFirebase = useCallback(
    async (idToken) => {
      const data = await authApi.firebaseLogin(idToken);
      establishSession(data);
      return data.user;
    },
    [establishSession],
  );

  const signUp = useCallback(
    async (payload) => {
      const data = await authApi.register(payload);
      establishSession(data);
      return data.user;
    },
    [establishSession],
  );

  const signOut = useCallback(async () => {
    try {
      disconnectSocket();
      await authApi.logout();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    const refreshed = await authApi.refresh();
    if (!refreshed?.accessToken) {
      throw new Error("Could not refresh the session.");
    }
    setAccessToken(refreshed.accessToken);
    const profile = await authApi.me();
    setUser(profile.user);
    return profile.user;
  }, []);

  useEffect(() => {
    let active = true;

    const restore = async () => {
      try {
        const refreshed = await authApi.refresh();
        if (!refreshed?.accessToken) throw new Error("No active session");
        setAccessToken(refreshed.accessToken);
        const profile = await authApi.me();
        if (active) setUser(profile.user);
      } catch {
        setAccessToken(null);
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    restore();
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      signIn,
      signInWithFirebase,
      signUp,
      signOut,
      refreshSession,
    }),
    [
      user,
      loading,
      signIn,
      signInWithFirebase,
      signUp,
      signOut,
      refreshSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
