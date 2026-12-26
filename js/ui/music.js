/** Background music with an on/off button. Browsers need a click before audio can start. */
import { MUSIC_URL, MUSIC_VOLUME } from "../config.js";

export function initMusic(button) {
  let audio = null;
  let isOn = false;
  let fadeTimer;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  function fadeTo(target) {
    clearInterval(fadeTimer);
    fadeTimer = setInterval(() => {
      const diff = target - audio.volume;
      if (Math.abs(diff) < 0.02) {
        audio.volume = target;
        clearInterval(fadeTimer);
        if (!target && !isOn) audio.pause();
      } else {
        audio.volume = clamp01(audio.volume + Math.sign(diff) * 0.02);
      }
    }, 60);
  }

  function setLabel(text, pressed) {
    button.textContent = text;
    button.setAttribute("aria-pressed", String(pressed));
  }

  button.addEventListener("click", async () => {
    if (!audio) {
      audio = new Audio(MUSIC_URL);
      audio.loop = true;
      audio.volume = 0;
    }
    isOn = !isOn;
    if (!isOn) {
      fadeTo(0);
      setLabel("\u266a Music off", false);
      return;
    }
    try {
      await audio.play();
      fadeTo(MUSIC_VOLUME);
      setLabel("\u266a Music on", true);
    } catch {
      isOn = false;
      setLabel("\u266a Music can\u2019t play here", false);
    }
  });

  // Pause while the tab is hidden, resume when it comes back.
  document.addEventListener("visibilitychange", () => {
    if (!audio) return;
    if (document.hidden) audio.pause();
    else if (isOn) audio.play().catch(() => {});
  });
}
