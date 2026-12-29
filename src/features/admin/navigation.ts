"use client";
import { useSyncExternalStore } from "react";
function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
export function usePanel() {
  return useSyncExternalStore(
    subscribe,
    () => location.hash.slice(1) || "curriculum",
    () => "curriculum",
  );
}
