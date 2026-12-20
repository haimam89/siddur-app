// Texts come from Sefaria's free library (fetched on demand, then kept offline by the service worker).
// Siddurim: Sefard and Ashkenaz (Metsudah, CC-BY), Edot HaMizrach (Shaliehsaboo Edition, CC0). Tanakh: Tanach with Nikkud.
import { NUSACHIM } from "./data.js";
const API = "https://www.sefaria.org/api";
export const TANAKH_VERSION = "Tanach with Nikkud";
export const siddurBase = (key) => (NUSACHIM[key] || NUSACHIM.sefard).index.replace(/_/g, " ");

const mem = new Map();
async function getJSON(url) {
  if (mem.has(url)) return mem.get(url);
  // retry a couple of times: a long prayer is many small requests, and one hiccup shouldn't leave a gap
  const once = () => fetch(url).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
  const p = once().catch(() => new Promise((ok) => setTimeout(ok, 700)).then(once)).catch(() => new Promise((ok) => setTimeout(ok, 1500)).then(once));
  mem.set(url, p);
  try { return await p; } catch (e) { mem.delete(url); throw e; }
}

// Returns { heRef, segments: [html...] , next, prev }
export async function getText(ref, version) {
  const v = version ? `?version=${encodeURIComponent("hebrew|" + version)}` : "?version=hebrew";
  const d = await getJSON(`${API}/v3/texts/${encodeURIComponent(ref)}${v}`);
  const ver = (d.versions || [])[0] || {};
  const flat = [];
  (function walk(x) { if (Array.isArray(x)) x.forEach(walk); else if (x != null && String(x).trim()) flat.push(String(x)); })(ver.text);
  return { heRef: d.heRef, ref: d.ref, segments: flat, next: d.next, prev: d.prev, sections: d.sections };
}

// The table of contents of each siddur ships with the app (data/), so menus open instantly and offline.
const idxCache = {};
export function getSiddurIndex(key = "sefard") {
  const t = (NUSACHIM[key] || NUSACHIM.sefard).index;
  if (!idxCache[t]) idxCache[t] = fetch(`data/${t}.json`).then((r) => { if (!r.ok) throw new Error("local"); return r.json(); })
    .catch(() => getJSON(`${API}/v2/index/${t}`)).catch((e) => { delete idxCache[t]; throw e; });
  return idxCache[t];
}

export async function getCalendar() {
  const d = await getJSON(`${API}/calendars?timezone=Asia/Jerusalem&diaspora=0`);
  const items = d.calendar_items || [];
  const parasha = items.find((i) => i.title && i.title.en === "Parashat Hashavua");
  return { parasha };
}

// Keep only safe inline tags from Sefaria's HTML (b, i, small, br, big, span with no attrs).
export function clean(html) {
  return String(html)
    .replace(/<sup[^>]*class="footnote-marker"[^>]*>.*?<\/sup>/gi, "")
    .replace(/<i[^>]*class="footnote"[^>]*>.*?<\/i>/gi, "")
    .replace(/<(\/?)(b|i|small|br|big|strong|em|sup)(\s[^>]*)?>/gi, "\u0001$1$2\u0002")
    .replace(/<[^>]+>/g, "")
    .replace(/\u0001/g, "<").replace(/\u0002/g, ">");
}
