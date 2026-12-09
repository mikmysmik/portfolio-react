
import { initPersonalAccountScene } from "./three/PersonalAccountScene.js";

const container = document.querySelector(".sidebar-decoration");

let cleanupScene = null;

if (container) {
    cleanupScene = initPersonalAccountScene(container);
}

window.addEventListener(
    "pagehide",
    () => {
        cleanupScene?.();
    },
    { once: true }
);
