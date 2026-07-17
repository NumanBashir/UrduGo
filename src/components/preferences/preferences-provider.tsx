"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type UrduTextSize = "small" | "medium" | "large";
export type MotionPreference = "system" | "reduced" | "full";

type PreferencesContextValue = {
  urduTextSize: UrduTextSize;
  setUrduTextSize: (size: UrduTextSize) => void;
  motionPreference: MotionPreference;
  setMotionPreference: (preference: MotionPreference) => void;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const URDU_SIZE_KEY = "urdugo:urdu-text-size";
const MOTION_KEY = "urdugo:motion-preference";
const PREFERENCES_EVENT = "urdugo:preferences-change";

function isUrduTextSize(value: string | null): value is UrduTextSize {
  return value === "small" || value === "medium" || value === "large";
}

function isMotionPreference(value: string | null): value is MotionPreference {
  return value === "system" || value === "reduced" || value === "full";
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(PREFERENCES_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(PREFERENCES_EVENT, onStoreChange);
  };
}

function getUrduTextSize(): UrduTextSize {
  const value = window.localStorage.getItem(URDU_SIZE_KEY);
  return isUrduTextSize(value) ? value : "medium";
}

function getMotionPreference(): MotionPreference {
  const value = window.localStorage.getItem(MOTION_KEY);
  return isMotionPreference(value) ? value : "system";
}

function setStoredPreference(key: string, value: string) {
  window.localStorage.setItem(key, value);
  window.dispatchEvent(new Event(PREFERENCES_EVENT));
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const urduTextSize = useSyncExternalStore<UrduTextSize>(
    subscribe,
    getUrduTextSize,
    () => "medium",
  );
  const motionPreference = useSyncExternalStore<MotionPreference>(
    subscribe,
    getMotionPreference,
    () => "system",
  );

  useEffect(() => {
    document.documentElement.dataset.urduSize = urduTextSize;
  }, [urduTextSize]);

  useEffect(() => {
    document.documentElement.dataset.motion = motionPreference;
  }, [motionPreference]);

  const value = useMemo(
    () => ({
      urduTextSize,
      setUrduTextSize: (size: UrduTextSize) =>
        setStoredPreference(URDU_SIZE_KEY, size),
      motionPreference,
      setMotionPreference: (preference: MotionPreference) =>
        setStoredPreference(MOTION_KEY, preference),
    }),
    [motionPreference, urduTextSize],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);

  if (!context) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }

  return context;
}
