import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PHASES = new Set(["bloodbath", "day", "night", "feast", "finale"]);
const DIE_MODES = new Set(["0", "1", "2", "3"]);
const MAX_EVENTS = 50;

function namesToEngine(text) {
  return text
    .replace(/\[Player1\]/gi, "%0")
    .replace(/\[Player2\]/gi, "%1")
    .replace(/\[Player3\]/gi, "%2")
    .replace(/\[Player4\]/gi, "%3")
    .replace(/\[they\]/gi, "%N0")
    .replace(/\[their\]/gi, "%G0")
    .replace(/\[them\]/gi, "%A0");
}

function participantCount(message) {
  const re = /%[a-zA-Z]*([0-9])/g;
  let max = -1;
  let match;
  while ((match = re.exec(message)) !== null) {
    max = Math.max(max, Number.parseInt(match[1], 10));
  }
  return max + 1;
}

function validatePack(pack, sourceName) {
  assert.ok(pack && typeof pack === "object", `${sourceName}: pack must be an object`);
  assert.ok(typeof pack.name === "string" && pack.name.trim(), `${sourceName}: missing pack name`);
  assert.ok(Array.isArray(pack.events) && pack.events.length > 0, `${sourceName}: events must be a non-empty array`);
  assert.ok(pack.events.length <= MAX_EVENTS, `${sourceName}: exceeds ${MAX_EVENTS} events`);

  pack.events.forEach((ev, idx) => {
    const label = `${sourceName} event[${idx}]`;
    assert.ok(typeof ev.text === "string" && ev.text.trim(), `${label}: empty text`);
    assert.ok(PHASES.has(ev.phase), `${label}: invalid phase "${ev.phase}"`);
    assert.ok(DIE_MODES.has(ev.die), `${label}: invalid die mode "${ev.die}"`);

    const count = participantCount(namesToEngine(ev.text));
    assert.ok(count >= 1, `${label}: must reference at least [Player1]`);
    if (ev.die === "2" || ev.die === "3") {
      assert.ok(count >= 2, `${label}: die="${ev.die}" requires [Player2] in text`);
    }
  });
}

function toBase64Url(str) {
  return Buffer.from(str, "utf-8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function encodePackUrl(events, baseUrl = "https://hungergamesimulator.org/custom") {
  const slim = events.map((e) => ({
    t: e.text,
    p: e.phase,
    d: e.die || "0",
  }));
  const code = toBase64Url(JSON.stringify({ v: 2, e: slim }));
  return `${baseUrl}?pack=${code}`;
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--validate-all")) {
    const here = dirname(fileURLToPath(import.meta.url));
    const templatesDir = join(here, "../templates");
    const files = readdirSync(templatesDir).filter((f) => f.endsWith(".json"));
    for (const file of files) {
      const fullPath = join(templatesDir, file);
      const pack = JSON.parse(readFileSync(fullPath, "utf8"));
      validatePack(pack, file);
      const url = encodePackUrl(pack.events);
      assert.ok(url.startsWith("https://hungergamesimulator.org/custom?pack="));
      console.log(`OK ${file} (${pack.events.length} events)`);
    }
    return;
  }

  const target = args[0] || "templates/starter-arena-pack.json";
  const pack = JSON.parse(readFileSync(resolve(target), "utf8"));
  validatePack(pack, target);
  console.log(encodePackUrl(pack.events));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
