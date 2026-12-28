import { copyFileSync, mkdirSync, readFileSync } from "node:fs";

// Ships the pre-rendered picture: a yawning penguin pedalling a bike dynamo to keep a tiny lighthouse lit for sleeping boats.
const picture = new URL("./entry.png", import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Gate check before writing: whole PNG, at most 1 MiB and 1024x1024.
const png = readFileSync(picture);
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (png.toString("ascii", 1, 4) !== "PNG" || png.length > 1_048_576 || width > 1024 || height > 1024) {
  throw new Error(`entry.png breaks the gate: ${png.length} bytes, ${width}x${height}`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(picture, `${outDir}/entry.png`);
console.log(`wrote ${outDir}/entry.png: ${width}x${height}, ${png.length} bytes`);
