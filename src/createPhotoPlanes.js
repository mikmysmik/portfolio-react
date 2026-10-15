import * as THREE from "three";

/** Create the two image planes used by the hero scene. */
export function createPhotoPlanes(scene) {
    const geometry = new THREE.PlaneGeometry(5.6, 5.6);
    const textureLoader = new THREE.TextureLoader();

    const firstTexture = textureLoader.load("/images/photo1.png");
    firstTexture.colorSpace = THREE.SRGBColorSpace;

    const secondTexture = textureLoader.load("/images/photo2.png");
    secondTexture.colorSpace = THREE.SRGBColorSpace;

    const firstMaterial = new THREE.MeshBasicMaterial({
        map: firstTexture,
        side: THREE.DoubleSide,
        transparent: true,
    });
    const secondMaterial = new THREE.MeshBasicMaterial({
        map: secondTexture,
        side: THREE.DoubleSide,
        transparent: true,
    });

    const first = new THREE.Mesh(geometry, firstMaterial);
    first.position.set(0, 0, 0.1);
    scene.add(first);

    const second = new THREE.Mesh(geometry, secondMaterial);
    second.position.copy(first.position);
    second.visible = false;
    scene.add(second);

    return { first, second };
}
