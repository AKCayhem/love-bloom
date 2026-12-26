/** Draws every phrase into one texture so thousands of sentences can share it. */

const CELL_WIDTH = 512;
const CELL_HEIGHT = 64;
const COLUMNS = 4;

/**
 * @returns {{texture: THREE.Texture, info: {aspect: number, uv: number[]}[]}}
 *   info[i] gives the width/height ratio and texture rectangle of phrase i.
 */
export function createAtlas(languages) {
  const rows = Math.ceil(languages.length / COLUMNS);
  const canvas = document.createElement("canvas");
  canvas.width = CELL_WIDTH * COLUMNS;
  canvas.height = CELL_HEIGHT * rows;

  const ctx = canvas.getContext("2d");
  ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";

  const info = languages.map(({ phrase }, i) => {
    const col = i % COLUMNS;
    const row = Math.floor(i / COLUMNS);
    const width = Math.min(CELL_WIDTH - 12, ctx.measureText(phrase).width) + 12;
    ctx.fillText(phrase, col * CELL_WIDTH + 6, row * CELL_HEIGHT + CELL_HEIGHT / 2 + 2, CELL_WIDTH - 12);
    return {
      aspect: width / CELL_HEIGHT,
      uv: [
        (col * CELL_WIDTH) / canvas.width,
        1 - ((row + 1) * CELL_HEIGHT) / canvas.height,
        width / canvas.width,
        CELL_HEIGHT / canvas.height,
      ],
    };
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return { texture, info };
}
