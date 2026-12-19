import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { fetchMe, loginRequest } from "../api/auth.js";
import { TOKEN_KEY, USER_KEY } from "../api/client.js";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearSessionStorage() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    localStorage.getItem(TOKEN_KEY) ? readStoredUser() : null
  );
  const [booting, setBooting] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_KEY))
  );
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setBooting(false);
      return;
    }

    fetchMe()
      .then((me) => {
        if (!active) return;
        if (me) {
          setUser(me);
          localStorage.setItem(USER_KEY, JSON.stringify(me));
        } else {
          clearSessionStorage();
          setUser(null);
        }
      })
      .catch(() => {
        if (!active) return;
        clearSessionStorage();
        setUser(null);
      })
      .finally(() => {
        if (active) setBooting(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSessionStorage();
      setUser(null);
      setBooting(false);
      setExpired(true);
    };
    window.addEventListener("iq:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("iq:unauthorized", handleUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const { token, user: loggedIn } = await loginRequest(email, password);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(loggedIn));
    setUser(loggedIn);
    setExpired(false);
    setBooting(false);
    return loggedIn;
  }, []);

  const logout = useCallback(() => {
    clearSessionStorage();
    setUser(null);
    setExpired(false);
    setBooting(false);
  }, []);

  const value = useMemo(
    () => ({ user, booting, expired, login, logout }),
    [user, booting, expired, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
