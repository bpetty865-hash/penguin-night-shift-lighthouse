// Draft generator: asks the public FLUX.1-schnell Space for one picture per seed.
// Usage: node tools/gen.mjs <prompt.txt> <outPrefix> <seed> [seed...]
// ponytail: serial calls to a free shared Space; swap the URL for a paid endpoint if it queues.
import { readFileSync, writeFileSync } from "node:fs";

const base = "https://black-forest-labs-flux-1-schnell.hf.space/gradio_api";
const [promptFile, prefix, ...seeds] = process.argv.slice(2);
const prompt = readFileSync(promptFile, "utf8").trim();

for (const seed of seeds) {
  const start = await fetch(`${base}/call/infer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: [prompt, Number(seed), false, 1024, 1024, 4] }),
  });
  const { event_id } = await start.json();
  const stream = await (await fetch(`${base}/call/infer/${event_id}`)).text();
  const done = stream.split("event: complete\ndata: ")[1];
  if (!done) { console.error(`seed ${seed}: ${stream.slice(-300)}`); continue; }
  const url = JSON.parse(done.split("\n")[0])[0].url;
  const img = Buffer.from(await (await fetch(url)).arrayBuffer());
  writeFileSync(`${prefix}-${seed}.webp`, img);
  console.log(`${prefix}-${seed}.webp ${img.length} bytes`);
}
