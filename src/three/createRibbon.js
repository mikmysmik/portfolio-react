import * as THREE from "three";
import RibbonGeometry from "../../RibbonGeometry.js";
import RibbonFrames from "../../RibbonFrames.js";

/** Build a ribbon mesh and its geometry from the existing ribbon configuration. */
// ============================================================
// WIDTH FUNCTION
// ============================================================

function createWidthFunction(widthPoints) {
    return function(index) {
        if (index <= widthPoints[0].point) {
            return widthPoints[0].w;
        }

        for (let i = 0; i < widthPoints.length - 1; i++) {
            const a = widthPoints[i];
            const b = widthPoints[i + 1];

            if (index <= b.point) {
                const k = (index - a.point) / (b.point - a.point);
                const s = k * k * (3 - 2 * k);

                return THREE.MathUtils.lerp(a.w, b.w, s);
            }
        }

        return widthPoints.at(-1).w;
    };
}


// ============================================================
// TWIST FUNCTION
// ============================================================

function createTwistFunction(rotations) {
    if (!rotations || rotations.length === 0) return () => 0;

    return function(index) {
        if (index <= rotations[0].point) {
            return rotations[0].angle;
        }

        for (let i = 0; i < rotations.length - 1; i++) {
            const a = rotations[i];
            const b = rotations[i + 1];

            if (index <= b.point) {
                const k = (index - a.point) / (b.point - a.point);
                const s = k * k * (3 - 2 * k);

                return THREE.MathUtils.lerp(a.angle, b.angle, s);
            }
        }

        return rotations.at(-1).angle;
    };
}


// ============================================================
// CREATE RIBBON
// ============================================================

export function createRibbon(data, scene) {
    const curvePoints = [];

    const isMobile = window.innerWidth <= 768;

    const transform = isMobile && data.transformMobile
        ? data.transformMobile
        : data.transformDesktop || data.transform;

    const { scale, offset } = transform;

    for (const p of data.points) {
        curvePoints.push(
            new THREE.Vector3(
                p[0] * scale.x + offset.x,
                p[1] * scale.y + offset.y,
                p[2] * scale.z + offset.z
            )
        );
    }

    const curve = new THREE.CatmullRomCurve3(
        curvePoints,
        false,
        "centripetal",
        0
    );

    const frames = new RibbonFrames(curve, data.segments ?? 200);
    const widthFunction = createWidthFunction(data.width);
    const twistFunction = createTwistFunction(data.rotations);

    const geometry = new RibbonGeometry({
        frames,
        width: widthFunction,
        twist: twistFunction,
        pointCount: data.points.length - 1
    });

    geometry.reverseProgress = data.reverseProgress ?? false;

    const material = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        vertexShader: `
            varying vec3 vNormal;
            varying vec3 vViewPosition;

            void main() {
                vNormal = normalize(normalMatrix * normal);
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                vViewPosition = -mvPosition.xyz;
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            varying vec3 vNormal;
            varying vec3 vViewPosition;

            void main() {
                vec3 frontColor = vec3(0.45, 0.28, 0.18); 
                vec3 backColor  = vec3(0.88, 0.80, 0.62); 

                vec3 normal = normalize(vNormal);
                if (!gl_FrontFacing) {
                    normal = -normal;
                }

                vec3 viewDir = normalize(vViewPosition);
            
                float light = max(dot(normal, vec3(0.3, 0.5, 0.8)), 0.0);
                float ambient = 0.45;
                float shading = ambient + light * 0.55;

                vec3 baseColor = gl_FrontFacing ? frontColor : backColor;

                gl_FragColor = vec4(baseColor * shading, 1.0);
            }
        `
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    return { mesh, geometry };
}

