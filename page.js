const scenes = [
  {
    key: "railway",
    name: "Cloudberry Railway",
    alt: document.querySelector(".diorama").alt,
  },
  {
    key: "cove",
    name: "Shell Cove",
    alt: "A crab waves beside a striped lighthouse as a turtle swims past.",
  },
  {
    key: "snow_post",
    name: "Snow Post",
    alt: "A fox carries a letter to the postbox outside a snowy chalet.",
  },
];

const root = document.documentElement;
const worlds = document.querySelector(".worlds");
const model = worlds.querySelector(".diorama");
const switcher = document.querySelector(".light-switch");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let sceneIndex = 0;

function showScene(step) {
  sceneIndex = (sceneIndex + step + scenes.length) % scenes.length;
  const scene = scenes[sceneIndex];
  const time = root.hasAttribute("data-night") ? "night" : "day";
  worlds.dataset.scene = scene.key;
  model.src = `images/${scene.key}-${time}.webp`;
  model.alt = scene.alt;
  worlds.querySelector(".scene-name").textContent = scene.name;
  worlds.querySelectorAll(".dots i").forEach((dot, i) => {
    dot.classList.toggle("selected", i === sceneIndex);
  });
  if (step && !reducedMotion.matches) {
    model.animate([
      { opacity: 0, transform: `translateX(${step * 5}%) translateY(-2%)` },
      { opacity: 1, transform: "none" },
    ], { duration: 330, easing: "ease-out" });
  }
}

switcher.addEventListener("click", () => {
  const night = root.toggleAttribute("data-night");
  switcher.setAttribute("aria-pressed", String(night));
  switcher.title = night ? "Switch to Daytime" : "Switch to Moonlight";
  document.querySelector('meta[name="theme-color"]').content = night ? "#102839" : "#fff8e9";
  showScene(0);
});

function addControls(container, surface, move) {
  container.querySelector(".prev").addEventListener("click", () => move(-1));
  container.querySelector(".next").addEventListener("click", () => move(1));
  container.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });

  let start;
  surface.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    surface.setPointerCapture(event.pointerId);
    start = event;
  });
  surface.addEventListener("pointercancel", () => { start = null });
  surface.addEventListener("pointerup", event => {
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) move(dx < 0 ? 1 : -1);
    start = null;
  });
}

addControls(worlds, worlds.querySelector(".stage"), showScene);

const viewer = document.querySelector("#viewer");
const enlarged = viewer.querySelector("img");
const shots = [...document.querySelectorAll(".shots button")];
let shotIndex = 0;

function showShot(step) {
  shotIndex = (shotIndex + step + shots.length) % shots.length;
  const shot = shots[shotIndex];
  const thumbnail = shot.querySelector("img");
  enlarged.src = thumbnail.src;
  enlarged.alt = thumbnail.alt;
  viewer.querySelector("p").textContent = shot.dataset.caption;
}

shots.forEach((shot, i) => {
  shot.setAttribute("aria-haspopup", "dialog");
  shot.addEventListener("click", () => {
    shotIndex = i;
    showShot(0);
    viewer.showModal();
  });
});
enlarged.draggable = false;
addControls(viewer, enlarged, showShot);

const trailer = document.querySelector("#trailer");
const video = trailer.querySelector("video");
document.querySelector(".watch").addEventListener("click", () => {
  trailer.showModal();
  // Native controls stay available if the browser blocks playback.
  video.play().catch(() => video.focus());
});
trailer.addEventListener("close", () => {
  video.pause();
  video.currentTime = 0;
});

for (const modal of [trailer, viewer]) {
  modal.querySelector(".close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", event => {
    if (event.target === modal) modal.close();
  });
}
