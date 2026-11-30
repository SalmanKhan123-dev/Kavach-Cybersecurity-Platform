import { useEffect, useState } from "react";
import { AuthContext } from "./contexts";
import {
  AUTH_EVENT,
  getActiveUser,
  loginDemoUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
} from "../utils/authStorage";
import { syncProgressAfterAuthChange } from "../utils/progressStorage";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getActiveUser());

  useEffect(() => {
    const syncAuth = () => {
      setUser(getActiveUser());
      syncProgressAfterAuthChange();
    };
    window.addEventListener("storage", syncAuth);
    window.addEventListener(AUTH_EVENT, syncAuth);
    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener(AUTH_EVENT, syncAuth);
    };
  }, []);

  const signUp = async (payload) => {
    const res = await registerUser(payload);
    if (res.ok) {
      setUser(res.user);
      syncProgressAfterAuthChange();
    }
    return res;
  };

  const signIn = async (payload) => {
    const res = await loginUser(payload);
    if (res.ok) {
      setUser(res.user);
      syncProgressAfterAuthChange();
    }
    return res;
  };

  const signInDemo = () => {
    const res = loginDemoUser();
    if (res.ok) {
      setUser(res.user);
      syncProgressAfterAuthChange();
    }
    return res;
  };

  const updateProfile = (payload) => {
    const res = updateUserProfile(payload);
    if (res.ok) {
      setUser(res.user);
    }
    return res;
  };

  const signOut = () => {
    logoutUser();
    setUser(null);
    syncProgressAfterAuthChange();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        signUp,
        signIn,
        signInDemo,
        updateProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
