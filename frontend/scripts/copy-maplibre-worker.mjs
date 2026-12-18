import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const packageJson = require.resolve("maplibre-gl/package.json");
const packageDir = dirname(packageJson);
const projectDir = dirname(dirname(fileURLToPath(import.meta.url)));
const destinationDir = join(projectDir, "public", "vendor", "maplibre");

mkdirSync(destinationDir, { recursive: true });
copyFileSync(
  join(packageDir, "dist", "maplibre-gl-worker.mjs"),
  join(destinationDir, "maplibre-gl-worker.mjs")
);
