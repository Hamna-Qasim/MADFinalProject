// ─────────────────────────────────────────────────────────────
//  UrbanThread — UserContext.js
//  Location: frontend/context/UserContext.js
//  Provides: user, isAdmin, login, logout, useUser hook
//  Session key aligned with App.js → @urbanthread_session
// ─────────────────────────────────────────────────────────────

import React, { createContext, useState, useContext, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const UserContext = createContext();

// ── Must match App.js and AuthScreen.js ───────────────────────
const SESSION_KEY  = "@urbanthread_session";
const ADMIN_EMAIL  = "admin@gmail.com";

// ─────────────────────────────────────────────────────────────
export const UserProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // ── Load saved session on app start ──
  useEffect(() => {
    const loadUser = async () => {
      try {
        const saved = await AsyncStorage.getItem(SESSION_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          setUser(parsed);
          setIsAdmin(parsed.email?.toLowerCase() === ADMIN_EMAIL);
        }
      } catch (e) { console.log("User load error:", e); }
    };
    loadUser();
  }, []);

  // ── Login — save session ──
  const login = async (userData) => {
    try {
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(userData));
      setUser(userData);
      setIsAdmin(userData.email?.toLowerCase() === ADMIN_EMAIL);
    } catch (e) { console.log("Login save error:", e); }
  };

  // ── Logout — clear session ──
  const logout = async () => {
    try {
      await AsyncStorage.removeItem(SESSION_KEY);
      setUser(null);
      setIsAdmin(false);
    } catch (e) { console.log("Logout error:", e); }
  };

  return (
    <UserContext.Provider value={{ user, isAdmin, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};

// ── Hook ───────────────────────────────────────────────────────
export const useUser = () => useContext(UserContext);
