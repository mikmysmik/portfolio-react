import * as THREE from "three";

/**
 * Owns scroll/resize bookkeeping for the Three.js scene. Keeping these browser
 * events out of ThreeScene makes the render loop easier to read and maintain.
 */
export function createSceneScrollController({
  camera,
  renderer,
  viewHeight,
  ribbonBindings,
  ribbonA,
  ribbonB,
  square,
  nailPolish,
  scissors,
  brush,
  listenerController,
}) {
  let needsUpdate = true;

  function pixelsToWorld(px) {
    return px * viewHeight / window.innerHeight;
  }

  function cacheSectionPositions() {
    for (const item of ribbonBindings) {
      if (item.section) {
        item.cachedOffsetTop = item.section.offsetTop;
        item.cachedHeight = item.section.offsetHeight;
      } else {
        item.cachedOffsetTop = 0;
        item.cachedHeight = 0;
      }
    }
  }

  function updateRibbonPositions() {
    const scrollY = window.scrollY;
    for (const item of ribbonBindings) {
      const relativeTop = item.cachedOffsetTop - scrollY;
      item.object.position.y = item.startY + pixelsToWorld(-relativeTop);
    }
  }

  function getSectionProgress(sectionItem) {
    const relativeTop = sectionItem.cachedOffsetTop - window.scrollY;
    const scrollDistance = window.innerHeight - relativeTop;
    const totalDistance = window.innerHeight + sectionItem.cachedHeight;
    return THREE.MathUtils.clamp(scrollDistance / totalDistance, 0, 1);
  }

  function updateRibbonScrollProgress() {
    const progress = getSectionProgress(ribbonBindings[3]);
    if (ribbonB.geometry?.updateProgress) ribbonB.geometry.updateProgress(progress);
  }

  function updateRibbonVisibility() {
    const scrollY = window.scrollY;
    const viewportHeight = window.innerHeight;
    const heroBinding = ribbonBindings[0];
    const servicesBinding = ribbonBindings[3];

    const heroVisible = scrollY < heroBinding.cachedOffsetTop + heroBinding.cachedHeight;
    const servicesVisible = scrollY + viewportHeight > servicesBinding.cachedOffsetTop
      && scrollY < servicesBinding.cachedOffsetTop + servicesBinding.cachedHeight;

    ribbonA.mesh.visible = heroVisible;
    square.visible = heroVisible;
    ribbonB.mesh.visible = servicesVisible;
    if (nailPolish.mesh) nailPolish.mesh.visible = servicesVisible;
    if (scissors.mesh) scissors.mesh.visible = servicesVisible;
    if (brush.mesh) brush.mesh.visible = servicesVisible;
  }

  function update() {
    updateRibbonPositions();
    updateRibbonScrollProgress();
    updateRibbonVisibility();
  }

  window.addEventListener("scroll", () => { needsUpdate = true; }, {
    passive: true,
    signal: listenerController.signal,
  });

  window.addEventListener("resize", () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const aspect = width / height;

    camera.left = -viewHeight * aspect / 2;
    camera.right = viewHeight * aspect / 2;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);

    cacheSectionPositions();
    needsUpdate = true;
  }, { signal: listenerController.signal });

  cacheSectionPositions();

  return {
    updateIfNeeded() {
      if (!needsUpdate) return;
      update();
      needsUpdate = false;
    },
    updateVisibility: updateRibbonVisibility,
    refresh() {
      cacheSectionPositions();
      needsUpdate = true;
    },
  };
}
