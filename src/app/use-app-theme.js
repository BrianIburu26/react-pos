import { useState, useSyncExternalStore } from "react";

const DEVICE_THEME_QUERY = "(prefers-color-scheme: dark)";
const THEME_STORAGE_KEY = "pos-theme";

function subscribeToDeviceTheme(onChange) {
  const media = window.matchMedia(DEVICE_THEME_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getDeviceTheme() {
  return window.matchMedia(DEVICE_THEME_QUERY).matches ? "dark" : "light";
}

function getServerTheme() {
  return "system";
}

function subscribeToSavedTheme(onChange) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function getSavedTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

function getServerPreference() {
  return null;
}

export default function useAppTheme() {
  const deviceTheme = useSyncExternalStore(
    subscribeToDeviceTheme,
    getDeviceTheme,
    getServerTheme,
  );
  const savedTheme = useSyncExternalStore(
    subscribeToSavedTheme,
    getSavedTheme,
    getServerPreference,
  );
  const [sessionTheme, setSessionTheme] = useState(null);

  function setTheme(theme) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      window.dispatchEvent(new Event("storage"));
      setSessionTheme(null);
    } catch {
      setSessionTheme(theme);
    }
  }

  return { theme: sessionTheme ?? savedTheme ?? deviceTheme, setTheme };
}
