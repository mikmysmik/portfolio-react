/** Dispose scene-owned GPU resources without disposing the renderer itself. */
export function disposeThreeScene(scene) {
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();

    scene.traverse((child) => {
        if (child.geometry && typeof child.geometry.dispose === "function") {
            geometries.add(child.geometry);
        }

        if (!child.material) return;
        const childMaterials = Array.isArray(child.material)
            ? child.material
            : [child.material];

        for (const material of childMaterials) {
            if (!material) continue;
            materials.add(material);

            for (const value of Object.values(material)) {
                if (value?.isTexture) textures.add(value);
            }
        }
    });

    for (const texture of textures) texture.dispose();
    for (const material of materials) material.dispose();
    for (const geometry of geometries) geometry.dispose();

    // The PMREM render target is disposed separately by the scene owner.
    scene.environment = null;
}
