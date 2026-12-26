import { STORAGE_KEY } from "./config.js";

/** Reads the set of found language indexes saved in this browser. */
export function loadFound() {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

/** Saves the set of found language indexes (ignored if storage is blocked). */
export function saveFound(found) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...found]));
  } catch {
    /* storage unavailable: progress simply won't persist */
  }
}
