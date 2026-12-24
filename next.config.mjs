import { cpSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
} from "next/constants.js";

const require = createRequire(import.meta.url);
export default function nextConfig(phase) {
  if ([PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD].includes(phase)) {
    const dist = dirname(require.resolve("pdfjs-dist/package.json"));
    cpSync(join(dist, "wasm"), join(process.cwd(), "public/pdfjs/wasm"), {
      recursive: true,
    });
  }
  return {};
}
