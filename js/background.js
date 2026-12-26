/**
 * Decorative, non-interactive background: glowing orbs, twinkling stars,
 * drifting phrases and falling petals, drawn on a 2D canvas behind the flower.
 */
const rand = (min, max) => min + Math.random() * (max - min);
const wrap = (v, min, max) => min + ((((v - min) % (max - min)) + (max - min)) % (max - min));
const make = (count, factory) => Array.from({ length: count }, factory);

export function startBackground(canvas, phrases) {
  const ctx = canvas.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width, height, dpr;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
  }
  addEventListener("resize", resize);
  resize();

  const stars = make(90, () => ({
    x: rand(0, 1),
    y: rand(0, 1),
    size: rand(0.4, 1.5),
    phase: rand(0, 6.28),
    speed: rand(0.4, 1.6),
  }));
  const orbs = make(14, () => ({
    x: rand(0, 1),
    y: rand(0, 1),
    radius: rand(50, 140),
    vx: rand(-0.004, 0.004),
    vy: rand(-0.006, -0.001),
    hue: rand(300, 345),
    alpha: rand(0.05, 0.12),
  }));
  const petals = make(16, () => ({
    x: rand(0, 1),
    y: rand(0, 1),
    size: rand(7, 16),
    fall: rand(0.02, 0.05),
    sway: rand(0, 6.28),
    angle: rand(0, 6.28),
    spin: rand(-0.8, 0.8),
    alpha: rand(0.25, 0.5),
    hue: rand(325, 350),
  }));
  const words = make(12, () => ({
    x: rand(0.03, 0.9),
    y: rand(0, 1),
    text: phrases[(Math.random() * phrases.length) | 0],
    size: rand(15, 26),
    rise: rand(0.006, 0.016),
    alpha: rand(0.1, 0.2),
  }));

  function drawOrbs(t) {
    for (const o of orbs) {
      const x = wrap(o.x + o.vx * t, -0.15, 1.15) * width;
      const y = wrap(o.y + o.vy * t, -0.2, 1.2) * height;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, o.radius);
      glow.addColorStop(0, `hsla(${o.hue},85%,65%,${o.alpha})`);
      glow.addColorStop(1, `hsla(${o.hue},85%,65%,0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(x - o.radius, y - o.radius, o.radius * 2, o.radius * 2);
    }
  }

  function drawStars(t) {
    for (const s of stars) {
      ctx.fillStyle = `rgba(255,225,245,${0.15 + 0.6 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase))})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.size, 0, 6.283);
      ctx.fill();
    }
  }

  function drawWords(t) {
    for (const w of words) {
      const y = wrap(w.y - w.rise * t, 0, 1);
      ctx.font = `italic ${w.size}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillStyle = `rgba(255,205,232,${w.alpha * Math.sin(Math.PI * y)})`;
      ctx.fillText(w.text, w.x * width, y * height);
    }
  }

  function drawPetals(t) {
    for (const p of petals) {
      const x = (p.x + Math.sin(t * 0.6 + p.sway) * 0.03) * width;
      const y = wrap(p.y + p.fall * t, -0.06, 1.06) * height;
      const s = p.size;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.angle + p.spin * t);
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.9, -s * 0.5, s * 0.7, s * 0.6, 0, s);
      ctx.bezierCurveTo(-s * 0.7, s * 0.6, -s * 0.9, -s * 0.5, 0, -s);
      ctx.fillStyle = `hsla(${p.hue},80%,72%,${p.alpha})`;
      ctx.fill();
      ctx.restore();
    }
  }

  function draw(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    drawOrbs(t);
    drawStars(t);
    drawWords(t);
    drawPetals(t);
  }

  if (reducedMotion) {
    draw(0);
    return;
  }
  const start = performance.now();
  (function loop(now) {
    draw((now - start) / 1000);
    requestAnimationFrame(loop);
  })(start);
}
