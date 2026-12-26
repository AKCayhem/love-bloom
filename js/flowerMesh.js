/** Turns the generated flower data into a single instanced mesh on the GPU. */
import { VERTEX_SHADER, FRAGMENT_SHADER } from "./shaders.js";
import { FOUND_PETAL_COLOR, FOUND_BRANCH_COLOR } from "./config.js";

export function createFlowerMesh(flower, texture) {
  const { data, count, branchStart } = flower;
  const attribute = (values, size) => new THREE.InstancedBufferAttribute(new Float32Array(values), size);

  const attributes = {
    aT: attribute(data.target, 3),
    aS: attribute(data.start, 3),
    aR: attribute(data.right, 3),
    aU: attribute(data.up, 3),
    aZ: attribute(data.size, 2),
    aUV: attribute(data.uv, 4),
    aC: attribute(data.color, 3),
    aD: attribute(data.delay, 1),
  };

  const plane = new THREE.PlaneBufferGeometry(1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.setAttribute("position", plane.attributes.position);
  for (const name in attributes) geometry.setAttribute(name, attributes[name]);
  geometry.instanceCount = count;

  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uP: { value: 0 }, uTex: { value: texture } },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;

  const originalColors = new Float32Array(attributes.aC.array);

  return {
    mesh,
    attributes,
    uniforms: material.uniforms,

    /** Recolours every sentence of one language (petals and branch differently). */
    highlight(languageIndex) {
      for (let k = 0; k < count; k++) {
        if (data.lang[k] !== languageIndex) continue;
        const [r, g, b] = k >= branchStart ? FOUND_BRANCH_COLOR : FOUND_PETAL_COLOR;
        attributes.aC.setXYZ(k, r, g, b);
      }
      attributes.aC.needsUpdate = true;
    },

    /** Restores the original pink and green colours. */
    resetColors() {
      attributes.aC.array.set(originalColors);
      attributes.aC.needsUpdate = true;
    },
  };
}
