// Checks that every siddur path in data.js exists in Sefaria, and fetches one piece of text from each.
import { NUSACHIM, NUSACH_PATHS, SIDDUR_MENUS } from "../../js/data.js";
const API = "https://www.sefaria.org/api";
const get = async (u) => { for (let i = 0; i < 3; i++) { try { const r = await fetch(u); if (r.ok) return await r.json(); } catch {} await new Promise((r) => setTimeout(r, 1000)); } throw new Error("failed " + u); };
const find = (idx, path) => { let n = idx.schema; for (const p of path.split(" > ")) { n = (n.nodes || []).find((c) => (c.title || "").trim() === p.trim()); if (!n) return null; } return n; };
const firstLeaf = (n, ref) => (n.nodes ? firstLeaf(n.nodes[0], `${ref}, ${n.nodes[0].title.trim()}`) : ref);
let bad = 0;
for (const [k, nu] of Object.entries(NUSACHIM)) {
  const idx = JSON.parse((await import("node:fs")).readFileSync(`../data/${nu.index}.json`, "utf8"));
  const paths = [...Object.values(NUSACH_PATHS[k]).map((x) => x.path), ...Object.values(SIDDUR_MENUS[k]).flat().map((x) => x[0])];
  const base = nu.index.replace(/_/g, " ");
  let ok = 0;
  for (const p of paths) {
    const n = find(idx, p);
    if (!n) { console.log("MISSING", k, p); bad++; continue; }
    ok++;
  }
  for (const key of ["shacharit", "tefillin", "mazon"]) {
    const n = find(idx, NUSACH_PATHS[k][key].path);
    const ref = firstLeaf(n, `${base}, ${NUSACH_PATHS[k][key].path.split(" > ").join(", ")}`);
    const d = await get(`${API}/v3/texts/${encodeURIComponent(ref)}?version=hebrew`);
    const v = (d.versions || [])[0] || {};
    console.log(k, key, "->", ref, "|", v.versionTitle, "|", JSON.stringify(v.text).slice(0, 70));
  }
  console.log(k, `${ok}/${paths.length} paths found`);
}
process.exit(bad ? 1 : 0);
