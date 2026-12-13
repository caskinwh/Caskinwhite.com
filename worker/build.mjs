import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";

const siteDir = new URL("../dist/", import.meta.url);
const assetNames = ["index.html", "community/index.html", "work/index.html", "style.css", "greeting-motion.js", "share-dancer.js"];
for (const folder of ["images", "fonts"]) {
  const names = await readdir(new URL(folder + "/", siteDir));
  assetNames.push(...names.sort().map((name) => folder + "/" + name));
}

const assets = {};
for (const name of assetNames) {
  const data = await readFile(new URL(name, siteDir));
  assets["/" + name] = data.toString("base64");
}

const worker = await readFile(new URL("./index.mjs", import.meta.url), "utf8");
await mkdir(new URL("server/", siteDir), { recursive: true });
await writeFile(new URL("server/index.js", siteDir), `const assets = ${JSON.stringify(assets)};\n${worker}`);
