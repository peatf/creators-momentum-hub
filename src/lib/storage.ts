import { createDefaultState, migrateState, STORAGE_KEY } from "./state";
import type { MomentumState } from "./types";

function canUseStorage() {
  if (typeof window === "undefined") return false;
  try {
    const testKey = "momentum-storage-test";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch (error) {
    console.warn("localStorage unavailable", error);
    return false;
  }
}

export function loadMomentumState(): MomentumState {
  if (!canUseStorage()) return createDefaultState();
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return createDefaultState();
  try {
    return migrateState(JSON.parse(raw));
  } catch (error) {
    console.error("Failed to parse momentum state", error);
    return createDefaultState();
  }
}

export function persistMomentumState(state: MomentumState) {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Failed to persist momentum state", error);
  }
}
