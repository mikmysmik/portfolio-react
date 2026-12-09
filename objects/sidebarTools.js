
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export function createSidebarTools({ scene, viewHeight = 9.2376 }) {
    let tools = null;
    let disposed = false;

    const loader = new GLTFLoader();

    loader.load(
        "/models/sidebar-tools.glb",

        (gltf) => {

             console.log("MODEL LOADED SUCCESSFULLY!");

                console.log("MODEL OBJECT:", gltf.scene);

                const box1 = new THREE.Box3().setFromObject(gltf.scene);

                console.log("MODEL BOUNDS:", box1);

                console.log(
                    "MODEL SIZE:",
                    box1.getSize(new THREE.Vector3())
                );;
            if (disposed) {
                gltf.scene.traverse((child) => {
                    if (child.isMesh) {
                        child.geometry.dispose();
                        const materials = Array.isArray(child.material)
                            ? child.material
                            : [child.material];

                        materials.forEach((material) => material?.dispose());
                    }
                });
                return;
            }

            tools = gltf.scene;

            // Center model
            const box = new THREE.Box3().setFromObject(tools);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());

            tools.position.sub(center);

            tools.position.x -= 2.5;
            tools.position.y -= 1.5;

            // Fit model into sidebar viewport
            const maxDimension = Math.max(size.x, size.y, size.z);

            if (maxDimension > 0) {
                const scale = (viewHeight * 0.85) / maxDimension;
                tools.scale.setScalar(scale);
            }

            console.log("ADDING MODEL TO SCENE:", tools);
            console.log("SCENE OBJECTS:", scene.children);

            scene.add(tools);
        },

        undefined,

        (error) => {
            console.error("MODEL LOADING ERROR:", error);
        }
    );

    return {
        get mesh() {
            return tools;
        },

        dispose() {
            disposed = true;

            if (!tools) return;

            scene.remove(tools);

            tools.traverse((child) => {
                if (!child.isMesh) return;

                child.geometry.dispose();

                const materials = Array.isArray(child.material)
                    ? child.material
                    : [child.material];

                materials.forEach((material) => material?.dispose());
            });

            tools = null;
        }
    };
}
