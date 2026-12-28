// Pairwise practice judge: same brief as the house judge, both orders, on a local OpenAI-compatible endpoint.
// Usage: JUDGE_URL=... JUDGE_KEY=... JUDGE_MODEL=... node tools/judge.mjs <mine> <rival> [rival...]
import { readFileSync } from "node:fs";

const brief = `You are make.fun's picture-desk judge, a storybook art director who loves a small visual gag with a warm heart.
Each entry outputs one picture of a penguin on the night shift alone at a tiny lighthouse, keeping the lamp lit for sleepy boats. You will be shown two pictures, Entry A and Entry B. Pick the picture that best tells the penguin's funny, cozy night-shift story in one glance.
Weigh them on these, most important first:
1. Shows a penguin working the night shift alone at a tiny lighthouse, keeping the lamp lit for sleepy boats, so anything off that subject loses to any picture on the subject.
2. Funny: a clear visual gag about the penguin's lone night-shift duty that lands without a caption.
3. Warm: the care for the sleepy boats comes through in the mood, the light and the colour.
4. Readable in one glance: one strong idea, a bold silhouette and a composition the eye takes in at once.
5. Craft of the picture: appealing character design, clean lighting and colour, and a convincing tiny lighthouse and night sea.
A small telling detail, such as a mug of cocoa or a nightcap, counts when it sharpens the joke or the warmth. Clutter for its own sake does not count.
Two pictures are almost never equally funny, warm and clear at a glance. Go through the criteria in order, find the first one where they differ, and let that decide unless a later one differs by much more.
Reply with one short reason, then a last line exactly: WINNER: A|B MARGIN: 1-5`;

const dataUrl = (p) => `data:image/${p.endsWith(".png") ? "png" : p.endsWith(".jpg") ? "jpeg" : "webp"};base64,${readFileSync(p).toString("base64")}`;

async function ask(a, b) {
  const res = await fetch(`${process.env.JUDGE_URL}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.JUDGE_KEY}` },
    body: JSON.stringify({
      model: process.env.JUDGE_MODEL,
      messages: [{ role: "user", content: [
        { type: "text", text: brief + "\n\nEntry A:" }, { type: "image_url", image_url: { url: dataUrl(a) } },
        { type: "text", text: "Entry B:" }, { type: "image_url", image_url: { url: dataUrl(b) } },
      ] }],
    }),
  });
  const text = (await res.json()).choices?.[0]?.message?.content ?? "";
  const m = text.match(/WINNER:\s*([AB])\s*MARGIN:\s*([1-5])/i);
  return m ? { pick: m[1].toUpperCase(), margin: +m[2], text } : { pick: null, margin: 0, text };
}

const [mine, ...rivals] = process.argv.slice(2);
for (const rival of rivals) {
  // Score for "mine" as the house does: 0.5 + margin/10 to the pick, the rest to the other; mean of both orders.
  const first = await ask(mine, rival), second = await ask(rival, mine);
  const s1 = first.pick ? (first.pick === "A" ? 0.5 + first.margin / 10 : 0.5 - first.margin / 10) : 0.5;
  const s2 = second.pick ? (second.pick === "B" ? 0.5 + second.margin / 10 : 0.5 - second.margin / 10) : 0.5;
  console.log(`${rival}: ${((s1 + s2) / 2).toFixed(2)}  | ${first.text.split("\n")[0].slice(0, 140)} | ${second.text.split("\n")[0].slice(0, 140)}`);
}
