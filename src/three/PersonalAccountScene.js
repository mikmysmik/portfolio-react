
import { createThreeScene } from "./createThreeScene.js";
import { createSidebarTools } from "../../objects/sidebarTools.js";
import { disposeThreeScene } from "./disposeThreeScene.js";

export function initPersonalAccountScene(container) {
    if (!container) {
        throw new Error("Personal Account 3D container not found");
    }

    const viewHeight = 9.2376;

    const {
        scene,
        camera,
        renderer,
        environmentTarget
    } = createThreeScene({
        container,
        viewHeight
    });

    const tools = createSidebarTools({
        scene,
        viewHeight
    });

    console.log("SIDEBAR CONTAINER:", container);
    console.log("CONTAINER SIZE:", {
        width: container.clientWidth,
        height: container.clientHeight
    });

    let animationId;
    let disposed = false;

    function resize() {
        if (disposed) return;

        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        const aspect = width / height;

        camera.left = -viewHeight * aspect / 2;
        camera.right = viewHeight * aspect / 2;
        camera.top = viewHeight / 2;
        camera.bottom = -viewHeight / 2;

        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
    }

    function animate() {
        if (disposed) return;

        animationId = requestAnimationFrame(animate);

        renderer.render(scene, camera);
    }

    const resizeObserver = new ResizeObserver(resize);

    resizeObserver.observe(container);

    resize();

    animate();

    return () => {
        disposed = true;

        cancelAnimationFrame(animationId);

        resizeObserver.disconnect();

        tools.dispose();

        disposeThreeScene(scene);

        environmentTarget.dispose();
        renderer.dispose();

        if (renderer.domElement.parentNode) {
            renderer.domElement.parentNode.removeChild(
                renderer.domElement
            );
        }
    };
}
