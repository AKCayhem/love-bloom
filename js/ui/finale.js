/** The message shown when all languages have been found. */
const $ = (id) => document.getElementById(id);
const BURST_EMOJI = ["\u{1F338}", "\u{1F497}", "\u2728", "\u{1F337}"];

export function initFinale({ onRestart }) {
  const overlay = $("fin");
  const closeButton = overlay.querySelector("button");

  closeButton.addEventListener("click", hide);
  overlay.querySelector("button.alt").addEventListener("click", onRestart);

  /** Shoots emoji outward from the centre of the screen. */
  function burst() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let k = 0; k < 42; k++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 140 + Math.random() * Math.min(innerWidth, innerHeight) * 0.45;
      const particle = document.createElement("span");
      particle.className = "bu";
      particle.textContent = BURST_EMOJI[k % BURST_EMOJI.length];
      particle.style.cssText = [
        `--dx:${Math.cos(angle) * distance}px`,
        `--dy:${Math.sin(angle) * distance}px`,
        `--rt:${(Math.random() - 0.5) * 540}deg`,
        `animation-delay:${0.35 + Math.random() * 0.35}s`,
        `font-size:${14 + Math.random() * 16}px`,
      ].join(";");
      overlay.appendChild(particle);
      setTimeout(() => particle.remove(), 2700);
    }
  }

  function show() {
    overlay.hidden = false;
    overlay.classList.remove("on");
    void overlay.offsetWidth; // restart the CSS animation
    overlay.classList.add("on");
    closeButton.focus({ preventScroll: true });
    burst();
  }

  function hide() {
    overlay.hidden = true;
    overlay.classList.remove("on");
  }

  return { show, hide };
}
