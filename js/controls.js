/**
 * Camera controls: drag to rotate, scroll or pinch to zoom.
 * When zoomed in, dragging up/down (or Shift + scroll) slides along the flower.
 */
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const defaultDistance = () => Math.min(7, 5 + Math.max(0, 1.1 - innerWidth / innerHeight) * 2.5);

const MIN_DISTANCE = 0.5;
const MAX_DISTANCE = 8;
const PAN_MIN = -2.7;
const PAN_MAX = 0.5;
const ZOOMED_IN_BELOW = 3.2; // under this distance, vertical drag pans instead of tilting
const IDLE_SPIN = 0.0025;
const TAP_TOLERANCE_PX = 6;

export const view = {
  yaw: 0.4,
  pitch: 0.18,
  distance: defaultDistance(),
  pan: 0,
  spin: IDLE_SPIN,
  autoRotate: true,
};
const pointers = new Map();

export function resetView() {
  Object.assign(view, {
    yaw: 0.4,
    pitch: 0.18,
    distance: defaultDistance(),
    pan: 0,
    spin: IDLE_SPIN,
    autoRotate: true,
  });
}

/** @param onTap called with (x, y) when the user taps or clicks without dragging */
export function attachControls(canvas, onTap) {
  let moved = 0;
  let pinchDistance = 0;
  let pressed = false;

  const pinchSize = () => {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  };

  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    pressed = true;
    moved = 0;
    view.autoRotate = false;
    if (pointers.size === 2) pinchDistance = pinchSize();
  });

  canvas.addEventListener("pointermove", (e) => {
    const previous = pointers.get(e.pointerId);
    if (!previous) return;

    if (pointers.size === 2) {
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      const size = pinchSize();
      view.distance = clamp((view.distance * pinchDistance) / size, MIN_DISTANCE, MAX_DISTANCE);
      pinchDistance = size;
      moved = 99;
      return;
    }

    const dx = e.clientX - previous[0];
    const dy = e.clientY - previous[1];
    view.yaw += dx * 0.007;
    if (view.distance < ZOOMED_IN_BELOW) {
      view.pan = clamp(view.pan + (dy * 0.77 * view.distance) / innerHeight, PAN_MIN, PAN_MAX);
    } else {
      view.pitch = clamp(view.pitch + dy * 0.006, -0.9, 1.1);
    }
    view.spin = dx * 0.007;
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > TAP_TOLERANCE_PX) canvas.classList.add("d");
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
  });

  canvas.addEventListener("pointerup", (e) => {
    pointers.delete(e.pointerId);
    canvas.classList.remove("d");
    if (pressed && moved < TAP_TOLERANCE_PX) onTap(e.clientX, e.clientY);
    if (!pointers.size) pressed = false;
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (e.shiftKey) {
        view.pan = clamp(view.pan - (e.deltaY || e.deltaX) * 0.0015 * view.distance, PAN_MIN, PAN_MAX);
      } else {
        view.distance = clamp(view.distance * (e.deltaY < 0 ? 0.92 : 1.08), MIN_DISTANCE, MAX_DISTANCE);
      }
    },
    { passive: false },
  );
}

/** Applies the current view to the camera and the flower. Call once per frame. */
export function updateView(camera, group) {
  if (!pointers.size) {
    view.yaw += view.spin;
    if (!view.autoRotate) view.spin *= 0.95;
  }
  if (view.autoRotate) view.spin = IDLE_SPIN;
  group.rotation.set(view.pitch, view.yaw, 0, "YXZ");

  const zoom = clamp((view.distance - 1) / 4, 0, 1); // 0 = close up, 1 = far away
  const targetY = -0.45 + 0.85 * (1 - zoom) + view.pan * (1 - zoom);
  camera.position.set(0, targetY + 0.15 * zoom, view.distance);
  camera.lookAt(0, targetY, 0);
}
