import { copyFileSync, mkdirSync, readFileSync } from "node:fs";

// makefun-x-reposts-02: the harness runs main.ts with no network and
// stdlib only. It copies POSTS.json (1-15 of the entrant's own X post
// addresses, id digits only) to /output, where the house reads the
// engagement counts for each listed post. No TypeScript annotations:
// plain Node 22 runs this file as-is.
const raw = readFileSync(new URL("POSTS.json", import.meta.url), "utf8");
const parsed = JSON.parse(raw);
const list = Array.isArray(parsed) ? parsed : parsed.posts;
if (!Array.isArray(list) || list.length < 1 || list.length > 15) {
  throw new Error("POSTS.json must list 1 to 15 X post addresses");
}
// Each address is the decimal post id from the X post URL (10-25 digits).
for (let i = 0; i < list.length; i++) {
  list[i] = String(list[i]).replace(/^https:\/\/x\.com\/[^/]+\/status\//, "");
}
for (const id of list) {
  if (typeof id !== "string" || !/^\d{10,25}$/.test(id)) {
    throw new Error("bad post id in POSTS.json: " + JSON.stringify(id));
  }
}
mkdirSync("/output", { recursive: true });
copyFileSync(new URL("POSTS.json", import.meta.url), "/output/POSTS.json");
// The 8 quoted posts must be distinct: a repeated address would waste a
// slot and could read as a duplicate entry to the house, so reject it here.
const seen = new Set();
for (const id of list) {
  if (seen.has(id)) {
    throw new Error("duplicate post id in POSTS.json: " + id);
  }
  seen.add(id);
}
console.log("copied " + list.length + " post addresses to /output/POSTS.json");
