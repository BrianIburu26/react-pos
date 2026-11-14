import { useEffect, useState } from "react";

export function isInstalledApp() {
  return typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true);
}

export function useInstalledApp() {
  const [installed, setInstalled] = useState(isInstalledApp);
  useEffect(() => {
    const displayMode = window.matchMedia("(display-mode: standalone)");
    const update = () => setInstalled(isInstalledApp());
    displayMode.addEventListener("change", update);
    return () => displayMode.removeEventListener("change", update);
  }, []);
  return installed;
}
