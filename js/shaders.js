/**
 * Every sentence is one instanced quad. It flies from a scattered start
 * position (aS) to its place on the flower (aT), oriented by the right (aR)
 * and up (aU) vectors, and shows its phrase from the text atlas (aUV).
 */
export const VERTEX_SHADER = `
  attribute vec3 aT, aS, aR, aU, aC;
  attribute vec2 aZ;
  attribute vec4 aUV;
  attribute float aD;
  uniform float uP;
  varying vec3 vC;
  varying vec2 vL;
  varying vec4 vUV;
  varying float vE;
  void main() {
    float e = smoothstep(0., 1., clamp((uP - aD) / .35, 0., 1.));
    vE = e;
    vec3 c = mix(aS, aT, e);
    vec3 p = c + aR * position.x * aZ.x + aU * position.y * aZ.y;
    vL = position.xy + .5;
    vC = aC;
    vUV = aUV;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`;

export const FRAGMENT_SHADER = `
  uniform sampler2D uTex;
  varying vec3 vC;
  varying vec2 vL;
  varying vec4 vUV;
  varying float vE;
  void main() {
    float x = gl_FrontFacing ? vL.x : 1. - vL.x;
    float a = texture2D(uTex, vUV.xy + vUV.zw * vec2(x, vL.y)).a;
    if (a < .14 || vE < .002) discard;
    gl_FragColor = vec4(vC * (.5 + .5 * vE), 1.);
  }`;
