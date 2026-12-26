/** The lock screen: answer the question to enter, with increasingly upset errors. */
import { LOCK_ANSWERS, RELOCK_AFTER_MS } from "../config.js";

const $ = (id) => document.getElementById(id);

// Shown after each wrong answer (the last one repeats with the attempt number).
const WRONG_MESSAGES = [
  "Hmm, that\u2019s not it. Try again \u{1F97A}",
  "Nope. Think a little harder, you know this one.",
  "Seriously?! You say it every single night. \u{1F624}",
  "Okay, now I\u2019m getting a little upset. \u{1F620}",
  "You\u2019re really testing me right now. \u{1F621}",
  "I can\u2019t believe you forgot. That actually hurts. \u{1F494}",
  "Fine. I\u2019m not talking to you until you get it right. \u{1F624}",
  "HOW DO YOU NOT KNOW THIS?! \u{1F621}\u{1F621}",
  "I\u2019M SO UPSET RIGHT NOW. TRY. AGAIN. \u{1F624}\u{1F525}",
];

// Shown on success, depending on which attempt got it right (first match wins).
const SUCCESS_MESSAGES = [
  { fromAttempt: 10, text: "Does this even matter for you? \u{1F610}", color: "#c9a5b8", holdMs: 2600 },
  { fromAttempt: 7, text: "You sure you\u2019re the right one? \u{1F928}", color: "#ffb199", holdMs: 2600 },
  { fromAttempt: 4, text: "It\u2019s about time \u{1F612}", color: "#ffd9b8", holdMs: 2600 },
  { fromAttempt: 1, text: "That\u2019s right, my dear \u{1F497}", color: "#ffd6ec", holdMs: 1800 },
];

/**
 * @param onFirstUnlock called once, the first time the page is unlocked
 * @param onRelock      called whenever the lock comes back later
 */
export function initLock({ onFirstUnlock, onRelock }) {
  const lock = $("lock");
  const form = $("lf");
  const input = $("la");
  const message = $("lm");
  const icon = form.querySelector(".lh");

  let failedAttempts = 0;
  let isFirstUnlock = true;
  let hiddenAt = 0;

  const normalize = (text) => text.toLowerCase().replace(/[^a-z]/g, "");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (input.disabled) return;

    if (LOCK_ANSWERS.includes(normalize(input.value))) {
      unlock(failedAttempts + 1);
    } else {
      rejectAnswer();
    }
  });

  function unlock(attempt) {
    const result = SUCCESS_MESSAGES.find((m) => attempt >= m.fromAttempt);
    message.style.color = result.color;
    message.style.fontSize = "20px";
    message.textContent = result.text;
    input.disabled = true;
    icon.textContent = "\u{1F513}";

    setTimeout(() => {
      lock.classList.add("ok");
      if (isFirstUnlock) {
        isFirstUnlock = false;
        document.body.classList.remove("locked");
        onFirstUnlock();
      }
    }, result.holdMs);
  }

  function rejectAnswer() {
    failedAttempts++;
    const anger = Math.min(failedAttempts, 10) / 10; // 0..1, grows with every mistake
    const hue = Math.round(340 - 340 * anger); // pink to red

    message.textContent =
      failedAttempts <= WRONG_MESSAGES.length
        ? WRONG_MESSAGES[failedAttempts - 1]
        : `${WRONG_MESSAGES[WRONG_MESSAGES.length - 1]} (Attempt #${failedAttempts})`;
    message.style.color = `hsl(${hue},${80 + Math.round(anger * 20)}%,${Math.round(76 - anger * 18)}%)`;
    message.style.fontSize = `${15 + anger * 8}px`;
    input.style.borderColor = `hsl(${hue},85%,${Math.round(60 - anger * 8)}%)`;

    form.style.setProperty("--amp", `${Math.min(4 + failedAttempts * 2.5, 24)}px`);
    form.classList.remove("sk");
    void form.offsetWidth; // restart the shake animation
    form.classList.add("sk");
    input.select();
  }

  /** Brings the lock back after the visitor has been away. */
  function relock() {
    if (isFirstUnlock || !lock.classList.contains("ok")) return;
    failedAttempts = 0;
    input.disabled = false;
    input.value = "";
    input.style.borderColor = "";
    message.textContent = "";
    message.style.color = "";
    message.style.fontSize = "";
    icon.textContent = "\u{1F512}";
    onRelock();
    lock.classList.remove("ok");
    setTimeout(() => input.focus(), 300);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > RELOCK_AFTER_MS) relock();
  });
  addEventListener("pageshow", (e) => {
    if (e.persisted) relock(); // restored from the browser's back/forward cache
  });

  input.focus();
}
