// Texts come from Sefaria's free library (fetched on demand, then kept offline by the service worker).
// Versions match the original app: Siddur Sefard (Metsudah, CC-BY) and Tanach with Nikkud (Public Domain).
const API = "https://www.sefaria.org/api";
export const TANAKH_VERSION = "Tanach with Nikkud";
export const SIDDUR = "Siddur_Sefard";

const mem = new Map();
async function getJSON(url) {
  if (mem.has(url)) return mem.get(url);
  const p = fetch(url).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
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

let siddurIndex = null;
export async function getSiddurIndex() {
  if (siddurIndex) return siddurIndex;
  siddurIndex = await getJSON(`${API}/v2/index/${SIDDUR}`);
  return siddurIndex;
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
