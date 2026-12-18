import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("_site/index.html", "utf8");
const ids = new Set();
for (const [, id] of html.matchAll(/\sid="([^"]+)"/g)) {
  assert(!ids.has(id), "Duplicate id: " + id);
  ids.add(id);
}
for (const [, link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (link.startsWith("#")) assert(ids.has(link.slice(1)), "Missing target: " + link);
  if (link.startsWith("assets/")) assert(existsSync("_site/" + link.split("?")[0]), "Missing asset: " + link);
}
assert(!html.includes("data-t="), "Found a legacy positional translation");
console.log("Verified homepage assets, unique IDs and local links.");
