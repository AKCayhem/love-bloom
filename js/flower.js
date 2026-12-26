/**
 * Generates the flower as thousands of sentence "instances".
 * Each petal, the stem and the leaves are curved surfaces; text lines are
 * laid across them row by row and every sentence records where it sits,
 * how it is oriented, its colour and when it should arrive.
 */
import { PETAL_COUNT, ROW_HEIGHT } from "./config.js";

const GOLDEN_ANGLE = 2.39996;
const LIGHT = new THREE.Vector3(0.4, 0.8, 0.5).normalize();
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

/**
 * @param {{aspect: number}[]} atlasInfo phrase shapes from createAtlas()
 * @returns {{data: object, count: number, branchStart: number}}
 *   branchStart is the first instance that belongs to the stem or leaves.
 */
export function buildFlowerData(atlasInfo) {
  const data = { target: [], start: [], right: [], up: [], size: [], uv: [], color: [], delay: [], lang: [] };
  const color = new THREE.Color();
  const phraseCount = atlasInfo.length;

  /**
   * Fills a parametric surface with rows of sentences.
   * @param position   (s, t) => Vector3, with s along the length and t across (-1..1)
   * @param rowHeight  world height of one text row
   * @param widthAt    (s) => usable width of the surface at s
   * @param paint      (s, shade) => sets `color` for the sentence
   * @param delayAt    (s) => animation delay (0..1)
   */
  function fillSurface(position, rowHeight, widthAt, paint, delayAt) {
    const quadHeight = rowHeight * 1.25;
    let s = 0.012;

    while (s < 0.985) {
      const e = 0.003;
      const speed = position(s + e, 0).distanceTo(position(s - e, 0)) / (2 * e);
      const ds = rowHeight / speed;
      const rowS = s + ds / 2;
      if (rowS > 0.99) break;

      const rowWidth = widthAt(rowS) * 0.97;
      let used = 0;

      if (rowWidth > quadHeight * 1.6) {
        for (;;) {
          // pick a random phrase that still fits on this row
          let phrase = -1;
          let width = 0;
          for (let attempt = 0; attempt < 10; attempt++) {
            const i = (Math.random() * phraseCount) | 0;
            const w = quadHeight * atlasInfo[i].aspect;
            if (used + w <= rowWidth) {
              phrase = i;
              width = w;
              break;
            }
          }
          if (phrase < 0) break;

          const t = ((used + width / 2) / rowWidth) * 2 - 1;
          const center = position(rowS, t);
          const right = position(rowS, t + 0.04)
            .sub(position(rowS, t - 0.04))
            .normalize();
          const up = position(rowS + 0.004, t)
            .sub(position(rowS - 0.004, t))
            .normalize();
          up.sub(right.clone().multiplyScalar(up.dot(right))).normalize();
          const normal = new THREE.Vector3().crossVectors(right, up);
          paint(rowS, Math.abs(normal.dot(LIGHT)));

          data.target.push(center.x, center.y, center.z);
          data.start.push((Math.random() - 0.5) * 9, Math.random() * 7 - 3.5, (Math.random() - 0.7) * 6);
          data.right.push(right.x, right.y, right.z);
          data.up.push(up.x, up.y, up.z);
          data.size.push(width, quadHeight);
          data.uv.push(...atlasInfo[phrase].uv);
          data.color.push(color.r, color.g, color.b);
          data.delay.push(delayAt(rowS));
          data.lang.push(phrase);
          used += width * 1.03;
        }
      }
      s += ds;
    }
  }

  addPetals();
  const branchStart = data.lang.length;
  addStem();
  addLeaves();
  return { data, count: data.lang.length, branchStart };

  /** Rose-like bloom: petals spiral outward, inner ones cupped, outer ones drooping. */
  function addPetals() {
    for (let j = 0; j < PETAL_COUNT; j++) {
      const f = j / (PETAL_COUNT - 1); // 0 = innermost, 1 = outermost
      const azimuth = j * GOLDEN_ANGLE;
      const tilt0 = 0.45 + 0.95 * Math.pow(f, 1.1);
      let curl = -0.5 + 1.5 * Math.pow(f, 0.9);
      if (Math.abs(curl) < 0.1) curl = curl < 0 ? -0.1 : 0.1;
      const length = 0.55 + 0.75 * f;
      const halfWidth = 0.26 + 0.5 * f;
      const baseRadius = 0.03 + 0.05 * f;
      const baseY = -0.32 * f;
      const phase = j * 1.7;
      const outline = (s) => Math.sqrt(Math.sin(Math.PI * Math.pow(0.1 + 0.8 * s, 0.8)));

      const position = (s, t) => {
        const angle = tilt0 + curl * s;
        const w = halfWidth * outline(s);
        const bend = 0.55 * t * t * w - 0.06 * f * Math.sin(t * 5 + phase + s * 4) * t * t;
        const radius =
          baseRadius + (length * (Math.cos(tilt0) - Math.cos(angle))) / curl - Math.cos(angle) * bend;
        const y = baseY + (length * (Math.sin(angle) - Math.sin(tilt0))) / curl + Math.sin(angle) * bend;
        const z = t * w;
        return v3(
          radius * Math.cos(azimuth) + z * Math.sin(azimuth),
          y,
          -radius * Math.sin(azimuth) + z * Math.cos(azimuth),
        );
      };

      fillSurface(
        position,
        ROW_HEIGHT,
        (s) => 2 * halfWidth * outline(s),
        (s, shade) => {
          const lightness = 0.46 + 0.2 * f + 0.1 * s - 0.1 * (1 - s) * (1 - f) + (Math.random() - 0.5) * 0.08;
          color.setHSL((330 + 14 * f + 8 * s) / 360, 0.88 - 0.15 * f, Math.min(0.8, lightness));
          color.multiplyScalar(0.6 + 0.5 * shade);
        },
        () => 0.15 + 0.45 * f + Math.random() * 0.08,
      );
    }
  }

  /** The stem is a thin cylinder wrapped in text. */
  function addStem() {
    fillSurface(
      (s, t) => {
        const angle = t * Math.PI;
        const radius = 0.05;
        return v3(radius * Math.cos(angle), -2.4 + s * 2.45, radius * Math.sin(angle));
      },
      ROW_HEIGHT,
      () => 0.31,
      () => color.setHSL(0.39, 0.8, 0.5 + Math.random() * 0.15),
      (s) => 0.02 + 0.2 * s,
    );
  }

  /** Two leaves that arch outward from the stem. */
  function addLeaves() {
    const leaves = [
      { azimuth: 0.5, baseY: -1.6 },
      { azimuth: 3.7, baseY: -1.15 },
    ];
    for (const { azimuth, baseY } of leaves) {
      const halfWidth = (s) => 0.17 * Math.pow(Math.sin(Math.PI * (0.05 + 0.9 * s)), 0.7);
      fillSurface(
        (s, t) => {
          const out = 0.05 + s;
          const y = baseY + 0.6 * s - 0.55 * s * s;
          const z = t * halfWidth(s);
          const fold = t * t * halfWidth(s) * 0.3;
          return v3(
            out * Math.cos(azimuth) + z * Math.sin(azimuth),
            y + fold,
            -out * Math.sin(azimuth) + z * Math.cos(azimuth),
          );
        },
        0.02,
        (s) => 2 * halfWidth(s),
        () => color.setHSL(0.38, 0.75, 0.45 + Math.random() * 0.15),
        (s) => 0.35 + 0.12 * s,
      );
    }
  }
}
