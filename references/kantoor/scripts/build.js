import { build as viteBuild } from "vite";
import { build } from "esbuild";
await viteBuild();
await build({
  entryPoints: ["src/preload.cjs"],
  outfile: "dist/preload.cjs",
  bundle: true,
  platform: "node",
  format: "cjs",
  external: ["electron"],
  target: "node22",
});
