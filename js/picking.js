/** Finds which sentence is under the pointer by intersecting its ray with every quad. */

/** @returns {number} language index of the clicked sentence, or -1 */
export function pickLanguage(clientX, clientY, camera, group, flower, attributes) {
  group.updateMatrixWorld();

  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(
    new THREE.Vector2((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1),
    camera,
  );

  // Work in the flower's own (rotated) space.
  const inverse = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const origin = raycaster.ray.origin.clone().applyMatrix4(inverse);
  const dir = raycaster.ray.direction.clone().transformDirection(inverse);

  const T = attributes.aT.array;
  const R = attributes.aR.array;
  const U = attributes.aU.array;
  const Z = attributes.aZ.array;

  let best = -1;
  let bestDistance = Infinity;

  for (let k = 0; k < flower.count; k++) {
    const n = k * 3;
    const [rx, ry, rz] = [R[n], R[n + 1], R[n + 2]];
    const [ux, uy, uz] = [U[n], U[n + 1], U[n + 2]];
    // quad normal = right x up
    const nx = ry * uz - rz * uy;
    const ny = rz * ux - rx * uz;
    const nz = rx * uy - ry * ux;
    const facing = dir.x * nx + dir.y * ny + dir.z * nz;
    if (Math.abs(facing) < 1e-6) continue;

    const t = ((T[n] - origin.x) * nx + (T[n + 1] - origin.y) * ny + (T[n + 2] - origin.z) * nz) / facing;
    if (t <= 0 || t >= bestDistance) continue;

    const hx = origin.x + dir.x * t - T[n];
    const hy = origin.y + dir.y * t - T[n + 1];
    const hz = origin.z + dir.z * t - T[n + 2];
    const insideX = Math.abs(hx * rx + hy * ry + hz * rz) < Z[k * 2] * 0.55;
    const insideY = Math.abs(hx * ux + hy * uy + hz * uz) < Z[k * 2 + 1] * 0.55;
    if (insideX && insideY) {
      bestDistance = t;
      best = k;
    }
  }
  return best < 0 ? -1 : flower.data.lang[best];
}
