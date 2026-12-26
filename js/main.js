/** Entry point: builds the flower and connects every part of the page. */
import { LANGUAGES } from "./data/languages.js";
import { BUILD_DURATION_MS, FIRST_START_DELAY_MS, RESTART_DELAY_MS } from "./config.js";
import { loadFound, saveFound } from "./storage.js";
import { createAtlas } from "./atlas.js";
import { buildFlowerData } from "./flower.js";
import { createFlowerMesh } from "./flowerMesh.js";
import { createScene } from "./scene.js";
import { attachControls, updateView, resetView } from "./controls.js";
import { pickLanguage } from "./picking.js";
import { startBackground } from "./background.js";
import { showToast, hideToast } from "./ui/toast.js";
import { createCollection } from "./ui/collection.js";
import { initMusic } from "./ui/music.js";
import { initFinale } from "./ui/finale.js";
import { initLock } from "./ui/lock.js";

const $ = (id) => document.getElementById(id);
const total = LANGUAGES.length;

// The flower starts building at `startTime` (never, until the page is unlocked).
let startTime = Infinity;
let progress = 0;
let collection = null;

startBackground(
  $("bg"),
  LANGUAGES.map((l) => l.phrase),
);
initMusic($("snd"));
initLock({
  onFirstUnlock: () => (startTime = performance.now() + FIRST_START_DELAY_MS),
  onRelock: () => {
    collection?.closePanel();
    hideToast();
  },
});

main();

async function main() {
  // Wait briefly for the web font so the text atlas is drawn with it.
  await Promise.race([
    document.fonts.load('600 44px "Cormorant Garamond"'),
    new Promise((r) => setTimeout(r, 1500)),
  ]);

  const found = loadFound();
  const { texture, info } = createAtlas(LANGUAGES);
  const flower = buildFlowerData(info);
  const flowerMesh = createFlowerMesh(flower, texture);
  const { renderer, scene, camera, group } = createScene($("c"));
  group.add(flowerMesh.mesh);
  found.forEach((i) => flowerMesh.highlight(i));

  const finale = initFinale({ onRestart: restart });
  collection = createCollection({
    languages: LANGUAGES,
    found,
    onSelectFound: (i) => announce(i, "In your collection", false),
  });
  $("again").addEventListener("click", restart);
  refresh();

  attachControls($("c"), handleTap);
  requestAnimationFrame(frame);

  function announce(index, status, isNew) {
    const { name, phrase } = LANGUAGES[index];
    showToast({ title: name, status, phrase, isNew });
  }

  function refresh() {
    collection.render();
    $("again").hidden = found.size < total;
  }

  function handleTap(x, y) {
    if (progress < 1.05) return; // still assembling
    const index = pickLanguage(x, y, camera, group, flower, flowerMesh.attributes);
    if (index < 0) return;

    const isNew = !found.has(index);
    found.add(index);
    flowerMesh.highlight(index);
    saveFound(found);

    const complete = found.size === total;
    announce(
      index,
      complete && isNew
        ? "You found every language."
        : isNew
          ? `New language found \u00b7 ${found.size} of ${total}`
          : "Already in your collection",
      isNew,
    );
    refresh();
    if (complete && isNew) setTimeout(finale.show, 2200);
  }

  /** "Wanna be loved again?": clears progress and replays the whole opening. */
  function restart() {
    found.clear();
    saveFound(found);
    flowerMesh.resetColors();
    finale.hide();
    collection.closePanel();
    hideToast();
    startTime = performance.now() + RESTART_DELAY_MS;
    resetView();

    const intro = $("intro");
    intro.style.animation = "none";
    void intro.offsetWidth;
    intro.style.animation = "";
    refresh();
  }

  function frame(now) {
    const elapsed = (now - startTime) / BUILD_DURATION_MS;
    progress = Math.max(0, Math.min(1.1, elapsed * 1.1));
    flowerMesh.uniforms.uP.value = progress;

    updateView(camera, group);
    $("ns").textContent = Math.round(
      flower.count * Math.pow(Math.min(1, progress / 1.05), 1.2),
    ).toLocaleString("en-US");
    $("prog").style.width = `${Math.max(0, Math.min(100, elapsed * 100))}%`;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
}
