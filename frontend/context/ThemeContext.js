// ─────────────────────────────────────────────────────────────
//  UrbanThread — ThemeContext.js
//  Location: frontend/context/ThemeContext.js
//  Provides: colors, isDark, toggleTheme, useTheme hook
//  Persists theme choice via AsyncStorage
// ─────────────────────────────────────────────────────────────

import React, { createContext, useState, useContext, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const ThemeContext = createContext();

// ── UrbanThread Light Palette ──────────────────────────────────
const LIGHT = {
  bg:        "#F8F6F3",   // warm off-white background
  card:      "#FFFFFF",   // pure white cards
  text:      "#1A1A1A",   // near-black text
  subText:   "#BBBAB5",   // muted labels / placeholders
  border:    "#EAE6E0",   // soft warm border
  inputBg:   "#F8F6F3",   // input field background
  primary:   "#1A1A1A",   // primary buttons / accents
  cream:     "#F5F0EB",   // button text / logo bg
  danger:    "#C0392B",   // destructive actions
  dangerBg:  "#FDEDEC",   // danger button background
  tabBar:    "#FFFFFF",
  header:    "#F8F6F3",
  isDark:    false,
};

// ── UrbanThread Dark Palette ───────────────────────────────────
const DARK = {
  bg:        "#111111",   // deep dark background
  card:      "#1A1A1A",   // dark card surface
  text:      "#F5F0EB",   // cream text
  subText:   "#666560",   // muted dark-mode labels
  border:    "#2A2A2A",   // subtle dark border
  inputBg:   "#222222",   // dark input fields
  primary:   "#F5F0EB",   // cream as primary in dark mode
  cream:     "#F5F0EB",   // stays cream
  danger:    "#E55A4E",   // slightly lighter danger for dark bg
  dangerBg:  "#2D1210",   // dark danger bg
  tabBar:    "#1A1A1A",
  header:    "#111111",
  isDark:    true,
};

const STORAGE_KEY = "@urbanthread_theme";

// ─────────────────────────────────────────────────────────────
export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  // ── Load saved theme on app start ──
  useEffect(() => {
    const load = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved === "dark") setIsDark(true);
      } catch (e) { console.log("Theme load error:", e); }
    };
    load();
  }, []);

  // ── Toggle and persist ──
  const toggleTheme = async () => {
    const next = !isDark;
    setIsDark(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch (e) { console.log("Theme save error:", e); }
  };

  const colors = isDark ? DARK : LIGHT;

  return (
    <ThemeContext.Provider value={{ colors, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// ── Hook ───────────────────────────────────────────────────────
export const useTheme = () => useContext(ThemeContext);