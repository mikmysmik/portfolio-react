import * as THREE from "three";

/**
 * Owns the render loop and first-render warmup for the shared Three.js scene.
 * Returns a cleanup function that stops scheduling animation frames.
 */
export function startSceneAnimation({
    scene,
    camera,
    renderer,
    scrollController,
    ribbonA,
    ribbonB,
    nailPolish,
    scissors,
    brush,
}) {
    let animationFrameId = 0;
    let running = true;
    let isWarmedUp = false;

    const isMobile = window.innerWidth <= 768;
    const ribbonSpeed = isMobile ? 0.7 : 0.3;
    let ribbon1Progress = 0;
    let ribbon1Finished = false;
    const clock = new THREE.Clock();

    function warmupIfNeeded() {
        if (isWarmedUp) return;

        const hasNailPolish = nailPolish && nailPolish.mesh;
        const hasScissors = scissors && scissors.mesh;
        const hasBrush = brush && brush.mesh;

        if (hasNailPolish && hasScissors && hasBrush) {
            nailPolish.mesh.visible = true;
            scissors.mesh.visible = true;
            brush.mesh.visible = true;

            scene.traverse((child) => {
                if (child.isMesh) child.frustumCulled = false;
            });

            renderer.compile(scene, camera);
            renderer.render(scene, camera);

            scene.traverse((child) => {
                if (child.isMesh) child.frustumCulled = true;
            });

            scrollController.updateVisibility();
            isWarmedUp = true;
            document.body.classList.remove("is-loading");
        }
    }

    function animate() {
        if (!running) return;
        // Do not lock page scrolling while GLB assets are loading.
        // Missing/slow models must not prevent the page and hero photos from working.
        document.body.classList.remove("is-loading");

        animationFrameId = requestAnimationFrame(animate);

        warmupIfNeeded();
        const delta = clock.getDelta();
        scrollController.updateIfNeeded();

        if (!ribbon1Finished) {
            ribbon1Progress += delta * ribbonSpeed;
            ribbon1Progress = Math.min(ribbon1Progress, 1);

            if (ribbonA.geometry && ribbonA.geometry.updateProgress) {
                ribbonA.geometry.updateProgress(ribbon1Progress);
            }

            if (ribbon1Progress >= 1) ribbon1Finished = true;
        }

        if (ribbonB.mesh.visible) {
            if (nailPolish && nailPolish.update) nailPolish.update(delta);
            if (scissors && scissors.update) scissors.update(delta);
            if (brush && brush.update) brush.update(delta);
        }

        renderer.render(scene, camera);
    }

    // Start rendering immediately; do not wait for GLB models to load.
    document.body.classList.remove("is-loading");
    animationFrameId = requestAnimationFrame(animate);

    return function stopSceneAnimation() {
        if (!running) return;
        running = false;
        cancelAnimationFrame(animationFrameId);
    };
}
