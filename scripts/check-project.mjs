import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoots = ["src", "objects", "ribbons", "models"];
const sourceExtensions = new Set([".js", ".jsx", ".mjs", ".cjs", ".css", ".json"]);
const errors = [];
let checkedImports = 0;

function walk(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) return walk(absolute);
    return /\.(?:js|jsx|mjs|cjs)$/.test(entry.name) ? [absolute] : [];
  });
}

function resolveLocalImport(importer, specifier) {
  const base = path.resolve(path.dirname(importer), specifier);
  const candidates = [base, ...[...sourceExtensions].map((extension) => `${base}${extension}`), ...["index.js", "index.jsx", "index.mjs"].map((name) => path.join(base, name))];
  return candidates.some((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
}

for (const relativeRoot of sourceRoots) {
  for (const file of walk(path.join(projectRoot, relativeRoot))) {
    const source = fs.readFileSync(file, "utf8");
    const importPattern = /(?:\bfrom\s*|\bimport\s*)["'](\.[^"']+)["']/g;
    for (const match of source.matchAll(importPattern)) {
      checkedImports += 1;
      if (!resolveLocalImport(file, match[1])) {
        errors.push(`${path.relative(projectRoot, file)}: unresolved local import ${match[1]}`);
      }
    }
  }
}

function requirePattern(relativeFile, pattern, description) {
  const absolute = path.join(projectRoot, relativeFile);
  if (!fs.existsSync(absolute)) {
    errors.push(`Missing required file: ${relativeFile}`);
    return;
  }
  if (!pattern.test(fs.readFileSync(absolute, "utf8"))) {
    errors.push(`${relativeFile}: expected ${description}`);
  }
}

requirePattern("src/main.jsx", /createRoot\s*\(/, "a React root created with createRoot()");
requirePattern("src/App.jsx", /sceneContainerRef=\{sceneRef\}/, "the Three.js container ref to be passed into ThreeScene");
requirePattern("src/App.jsx", /heroSectionRef=\{heroRef\}/, "the hero section ref to be passed into ThreeScene");
requirePattern("src/App.jsx", /servicesSectionRef=\{servicesRef\}/, "the services section ref to be passed into ThreeScene");
requirePattern("src/components/Header.jsx", /onOpenAuth\?\.\(/, "authentication modal opening to be handled through props");
requirePattern("src/components/AuthModal.jsx", /isOpen/, "the authentication modal to receive its open state");
requirePattern("src/section/ServicesSection.jsx", /emitUIEvent\("service-object-hover"/, "the service-object event bridge to remain wired");

const header = fs.readFileSync(path.join(projectRoot, "src/components/Header.jsx"), "utf8");
if (/open-auth-modal/.test(header)) errors.push("src/components/Header.jsx: obsolete open-auth-modal event still exists");
const scene = fs.readFileSync(path.join(projectRoot, "src/three/ThreeScene.jsx"), "utf8");
for (const selector of ['getElementById("scene")', 'getElementById("hero")', 'getElementById("ribbon-1")']) {
  if (scene.includes(selector)) errors.push(`src/three/ThreeScene.jsx: obsolete DOM lookup remains: ${selector}`);
}

if (errors.length) {
  console.error("Project checks failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Project checks passed. Verified ${checkedImports} relative imports and key React/Three.js migration wiring.`);
}
