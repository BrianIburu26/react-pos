import { useCallback, useEffect, useRef, useState } from "react";
import { AuthContext } from "./auth-context.js";

const AUTH_API = "/api/auth";

async function requestAuthApi(path, options = {}) {
  let response;

  try {
    response = await fetch(`${AUTH_API}${path}`, {
      credentials: "include",
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "We could not reach the backend. Make sure the Express server is running.",
    );
  }

  let result;
  try {
    result = response.status === 204 ? null : await response.json();
  } catch {
    throw new Error("The backend returned a response we could not read.");
  }

  if (!response.ok) {
    throw new Error(result?.message || "The request could not be completed.");
  }

  return result;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const requestVersion = useRef(0);

  useEffect(() => {
    let isMounted = true;
    const currentVersion = requestVersion.current;

    requestAuthApi("/session")
      .then((result) => {
        if (isMounted && requestVersion.current === currentVersion) {
          setUser(result.user);
        }
      })
      .catch(() => {
        if (isMounted && requestVersion.current === currentVersion) {
          setUser(null);
        }
      })
      .finally(() => {
        if (isMounted && requestVersion.current === currentVersion) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function signIn({ email, password }) {
    const currentVersion = ++requestVersion.current;

    try {
      const result = await requestAuthApi("/sign-in", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (requestVersion.current === currentVersion) {
        setUser(result.user);
        setIsLoading(false);
      }

      return result.user;
    } catch (error) {
      if (requestVersion.current === currentVersion) {
        setIsLoading(false);
      }
      throw error;
    }
  }

  async function signUp({ fullName, email, password }) {
    const currentVersion = ++requestVersion.current;

    try {
      const result = await requestAuthApi("/sign-up", {
        method: "POST",
        body: JSON.stringify({ fullName, email, password }),
      });

      if (requestVersion.current === currentVersion) {
        setUser(result.authenticated ? result.user : null);
        setIsLoading(false);
      }

      return result;
    } catch (error) {
      if (requestVersion.current === currentVersion) {
        setIsLoading(false);
      }
      throw error;
    }
  }

  async function signOut() {
    const currentVersion = ++requestVersion.current;
    await requestAuthApi("/sign-out", { method: "POST" });

    if (requestVersion.current === currentVersion) {
      setUser(null);
      setIsLoading(false);
    }
  }

  const refreshSession = useCallback(async () => {
    const currentVersion = ++requestVersion.current;
    setIsLoading(true);
    try {
      const result = await requestAuthApi("/session");
      if (requestVersion.current === currentVersion) setUser(result.user);
      return result.user;
    } finally {
      if (requestVersion.current === currentVersion) setIsLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signUp, signOut, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

