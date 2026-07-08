import { cp, mkdir, rm } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const dist = new URL("dist/", root);

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

for (const item of ["index.html", "gameplay.html", "src", "vendor"]) {
  await cp(new URL(item, root), new URL(item, dist), { recursive: true });
}

console.log("build complete: dist");
