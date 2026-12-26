/** Shared settings. Tweak the experience from here. */

export const STORAGE_KEY = "love-found"; // localStorage key for collection progress

// Lock screen
export const LOCK_ANSWERS = ["pooky", "pookie"];
export const RELOCK_AFTER_MS = 15000; // lock again if the page was hidden this long

// Flower animation
export const BUILD_DURATION_MS = 11500; // how long the words take to assemble
export const FIRST_START_DELAY_MS = 6000; // after unlocking: intro text, then flower
export const RESTART_DELAY_MS = 5400; // after "Wanna be loved again?"
export const PETAL_COUNT = 46;
export const ROW_HEIGHT = 0.021; // text line height on the petals

// Colours (r, g, b from 0 to 1) used for languages that have been found
export const FOUND_PETAL_COLOR = [0.78, 0.71, 1];
export const FOUND_BRANCH_COLOR = [0.78, 1, 0.72];

// Music
export const MUSIC_URL = "assets/music.mp3";
export const MUSIC_VOLUME = 0.15;
