import { useEffect } from "react";

import ribbon1 from "../../ribbons/ribbon1.js";
import ribbon2 from "../../ribbons/ribbon2.js";
import { createNailPolish } from "../../objects/nailPolish.js";
import { createScissors } from "../../objects/scissors.js";
import { createBrush } from "../../objects/brush.js";
import { subscribeUIEvent } from "./uiEvents.js";
import { createSceneScrollController } from "./sceneScroll.js";
import { createPhotoPlanes } from "./createPhotoPlanes.js";
import { disposeThreeScene } from "./disposeThreeScene.js";
import { createThreeScene } from "./createThreeScene.js";
import { createRibbon } from "./createRibbon.js";
import { startSceneAnimation } from "./startSceneAnimation.js";

export default function ThreeScene({ sceneContainerRef, heroSectionRef, servicesSectionRef }) {
    useEffect(() => {
    // ============================================================
    // THREE.JS CORE (scene, camera, renderer, environment and lights)
    // ============================================================

    const viewHeight = 9.2376;
    const listenerController = new AbortController();
    const sceneContainer = sceneContainerRef.current;
    const heroSection = heroSectionRef.current;
    const ribbon1Section = servicesSectionRef.current;

    // Validate the React-owned DOM targets before allocating WebGL resources.
    if (!sceneContainer || !heroSection || !ribbon1Section) {
        throw new Error("Three.js requires the scene container, hero, and services sections to be mounted.");
    }

    const { scene, camera, renderer, environmentTarget } = createThreeScene({
        container: sceneContainer,
        viewHeight,
    });


    // ============================================================
    // RIBBONS
    // ============================================================

    const ribbonA = createRibbon(ribbon1, scene);
    const ribbonB = createRibbon(ribbon2, scene);


    // ============================================================
    // SECTIONS
    // ============================================================

    // ============================================================
    // 3D OBJECTS
    // ============================================================

    const nailPolish = createNailPolish({ scene, camera, section: ribbon1Section });
    const scissors = createScissors({ scene, camera, section: ribbon1Section });
    const brush = createBrush({ scene, camera, section: ribbon1Section });

    // ============================================================
    // SERVICE LABEL INTERACTION
    // React owns the label hover/focus handlers. This scene only reacts
    // to the semantic event, so it no longer queries the DOM for labels.
    // ============================================================

    const serviceObjects = {
        "label-polish": nailPolish,
        "label-scissors": scissors,
        "label-brush": brush,
    };

    const unsubscribeServiceHover = subscribeUIEvent("service-object-hover", ({ object, active } = {}) => {
        if (window.innerWidth <= 768) return;
        const target = serviceObjects[object];
        if (target && typeof target.setTargetProgress === "function") {
            target.setTargetProgress(active ? 1 : 0);
        }
    });
    listenerController.signal.addEventListener("abort", unsubscribeServiceHover, { once: true });


    // ============================================================
    // PHOTOS
    // ============================================================

    const { first: square, second: photo2 } = createPhotoPlanes(scene);

    // RENDER ORDER
    square.renderOrder = 1;
    ribbonA.mesh.renderOrder = 2;
    photo2.renderOrder = 3;


    // ============================================================
    // RIBBON BINDINGS
    // ============================================================

    const ribbonBindings = [
        {
            object: ribbonA.mesh,
            section: heroSection,
            startY: ribbonA.mesh.position.y
        },
        {
            object: square,
            section: heroSection,
            startY: square.position.y
        },
        {
            object: photo2,
            section: heroSection,
            startY: photo2.position.y
        },
        {
            object: ribbonB.mesh,
            section: ribbon1Section,
            startY: ribbonB.mesh.position.y
        }
    ];


    // ============================================================
    // SCROLL LOGIC & POSITIONS
    // ============================================================

    const scrollController = createSceneScrollController({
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
    });


    // Team carousel interaction is handled by the React TeamSection component.


    // ============================================================
    // START & ANIMATION LIFECYCLE
    // ============================================================

    const stopAnimation = startSceneAnimation({
        scene,
        camera,
        renderer,
        scrollController,
        ribbonA,
        ribbonB,
        nailPolish,
        scissors,
        brush,
    });

    return () => {
        stopAnimation();
        listenerController.abort();
        disposeThreeScene(scene);
        environmentTarget.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
        document.body.classList.remove("is-loading");
    };
    }, []);

    return null;
}
