import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/**
 * Create and configure the shared Three.js scene infrastructure.
 * The caller owns the returned renderer and environment render target and
 * should dispose them when the React component unmounts.
 */
export function createThreeScene({ container, viewHeight = 9.2376 }) {
    if (!container) {
        throw new Error("Three.js container was not provided by the React component.");
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);

    camera.left = -viewHeight * aspect / 2;
    camera.right = viewHeight * aspect / 2;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.updateProjectionMatrix();
    camera.position.set(0, 0, 8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        stencil: true,
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.debug.checkShaderErrors = false;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const environment = new RoomEnvironment(renderer);
    let environmentTarget;

    try {
        environmentTarget = pmremGenerator.fromScene(environment);
        scene.environment = environmentTarget.texture;
    } finally {
        environment.dispose();
        pmremGenerator.dispose();
    }

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);
    scene.add(new THREE.AmbientLight(0xffffff, 1));

    return { scene, camera, renderer, environmentTarget };
}
