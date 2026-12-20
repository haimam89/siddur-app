import { $, $$, esc, icon, heNum, tehillimToday, nameLetters, verses119ForLetter, toast, dayKey } from "./util.js";
import { S, save, push, back, sheet, registerTab, setTab, markDone, refreshRoot } from "./app.js";
import { TANAKH, CHAT_SUGGESTIONS, APP_NAME, NUSACHIM, NUSACH_ORDER, NUSACH_PATHS, SIDDUR_MENUS, SIDDUR_GROUP_STYLE } from "./data.js";
import { getText, getSiddurIndex, clean, TANAKH_VERSION, siddurBase } from "./sefaria.js";
export { openKabbalaPicker, openMyKabbalot, openMeatSheet, openTefillin, openBrachot, openWallpaper, scheduleReminders } from "./extras.js";
import { openTefillin, openBrachot, openWallpaper } from "./extras.js";

/* ====================== READER ======================
   sections: async () => [{ title, ref, segments, verses: bool }] ; renders progressively. */
export function openReader({ title, load, doneId, compass = false, toc = false, onNext, nextLabel, keyRef, root = null }) {
  const build = (el) => {
    el.innerHTML = `${root ? "" : `<div class="topbar blur"><button class="ib" data-r="back">${icon("chevron_right")}</button><div class="t">${esc(title)}</div>
        ${toc ? `<button class="ib" data-r="toc">${icon("format_list_bulleted")}</button>` : ""}${compass ? `<button class="ib orange" data-r="compass">${icon("explore", "o")}</button>` : ""}</div>`}
      <div class="reader ${S.layout === "flow" ? "flow" : ""}" style="--fs:${S.fontScale}"><div class="loading">טוען...</div></div>
      <div class="fab-row ${root ? "above-nav" : ""}"><button class="fab ai" data-r="ai">${icon("auto_awesome")}</button><button class="fab" data-r="share">${icon("share", "o")}</button>
        <button class="fab" data-r="hl"><span class="rainbow"></span></button><button class="fab" data-r="font">Aa</button></div>`;
    const R = $(".reader", el);
    let hlMode = false, sections = [];
    (async () => {
      try {
        let first = true;
        for await (const sec of load()) {
          if (first) { R.innerHTML = ""; first = false; }
          sections.push(sec);
          const wrap = document.createElement("section");
          wrap.dataset.ref = sec.ref || "";
          wrap.innerHTML = (sec.title ? (sec.big ? `<h2>${esc(sec.title)}</h2>` : `<h4>${esc(sec.title)}</h4>`) : "") +
            sec.segments.map((s, i) => `<p class="seg ${isHL(sec.ref, i) ? "hl" : ""}" data-i="${i}">${sec.verses ? `<span class="vn">${heNum(i + 1 + (sec.offset || 0))}</span>` : ""}${clean(s)}</p>`).join("");
          R.appendChild(wrap);
        }
        if (first) R.innerHTML = `<div class="loading">לא נמצא טקסט</div>`;
        if (onNext) {
          const b = document.createElement("button"); b.className = "btn next-ch"; b.textContent = nextLabel || "הפרק הבא";
          b.onclick = onNext; R.appendChild(b);
        }
        if (doneId) markDoneWhenRead(el, doneId);
      } catch (e) {
        console.error(e);
        R.innerHTML = `<div class="loading">אין חיבור לאינטרנט. הטקסט יישמר לשימוש בלי אינטרנט אחרי הפתיחה הראשונה.</div>`;
      }
    })();
    el.addEventListener("click", (e) => {
      const seg = e.target.closest(".seg");
      if (seg && hlMode) {
        const ref = seg.closest("section").dataset.ref, i = +seg.dataset.i;
        const on = !seg.classList.contains("hl"); seg.classList.toggle("hl", on);
        toggleHL(ref, i, on, seg.textContent, title);
        return;
      }
      const b = e.target.closest("[data-r]"); if (!b) return;
      const a = b.dataset.r;
      if (a === "back") back();
      if (a === "font") fontSheet(R);
      if (a === "hl") { hlMode = !hlMode; b.style.outline = hlMode ? "3px solid #F7C873" : ""; toast(hlMode ? "לחצו על פסוק כדי לסמן אותו" : "סימון כבוי"); }
      if (a === "share") shareText(title, R);
      if (a === "ai") openAsk(`הסבר לי בקצרה על ${title}`);
      if (a === "toc") tocSheet(R);
      if (a === "compass") compassSheet();
    });
  };
  if (root) { build(root); return root; }
  return push(build, { cls: "light" });
}
function markDoneWhenRead(el, id) {
  const sc = el.classList.contains("screen") ? el : el.closest(".screen");
  const chk = () => { if (sc.scrollTop + sc.clientHeight > sc.scrollHeight - 400) { markDone(id); sc.removeEventListener("scroll", chk); } };
  sc.addEventListener("scroll", chk, { passive: true });
  setTimeout(chk, 800);
}
const isHL = (ref, i) => S.highlights.some((h) => h.ref === ref && h.i === i);
function toggleHL(ref, i, on, text, title) {
  S.highlights = S.highlights.filter((h) => !(h.ref === ref && h.i === i));
  if (on) S.highlights.unshift({ ref, i, text: text.slice(0, 220), title, t: Date.now() });
  save();
}
function fontSheet(R, after) {
  const pt = () => `${Math.round(22 * (S.fontScale || 1))}pt`;
  sheet(`<h3>גודל גופן לקריאה</h3><div class="row" style="justify-content:center;gap:18px;margin:16px 0 8px">
    <button class="fab" data-f="-1" style="width:56px;height:56px">${icon("text_decrease")}</button>
    <span class="num" id="fsv" style="font-size:20px;width:70px;text-align:center">${pt()}</span>
    <button class="fab" data-f="1" style="width:56px;height:56px">${icon("text_increase")}</button></div>
    <p class="center" style="font-family:var(--serif);font-size:calc(19.5px * var(--fs, 1));color:var(--ink);margin:10px 0 4px" id="fsp">בָּרוּךְ אַתָּה יְהֹוָה</p>`, (sh) => {
    sh.style.setProperty("--fs", S.fontScale || 1);
    sh.onclick = (e) => {
      const b = e.target.closest("[data-f]"); if (!b) return;
      S.fontScale = Math.max(.7, Math.min(1.8, Math.round(((S.fontScale || 1) + (+b.dataset.f) * .1) * 10) / 10)); save();
      R.style.setProperty("--fs", S.fontScale); sh.style.setProperty("--fs", S.fontScale); $("#fsv", sh).textContent = pt(); after && after();
    };
  });
}
async function shareText(title, R) {
  const hl = $$(".seg.hl", R).map((p) => p.textContent.replace(/^\S+\s/, "")).join("\n");
  const text = `${title}\n\n${hl || $$(".seg", R).slice(0, 3).map((p) => p.textContent).join("\n")}\n\n— ${APP_NAME}`;
  try { if (navigator.share) await navigator.share({ title, text }); else { await navigator.clipboard.writeText(text); toast("הטקסט הועתק"); } } catch {}
}
function tocSheet(R) {
  const heads = $$("h4, h2", R);
  if (!heads.length) return;
  const close = sheet(`<h3>תוכן</h3><div class="list" style="margin-top:10px">${heads.map((h, i) => `<button class="li" data-h="${i}"><span class="lbl">${esc(h.textContent)}</span>${icon("chevron_left", "chev")}</button>`).join("")}</div>`, (sh, cl) => {
    sh.onclick = (e) => { const b = e.target.closest("[data-h]"); if (!b) return; cl(); heads[+b.dataset.h].scrollIntoView({ behavior: "smooth", block: "start" }); };
  });
}
function compassSheet() {
  sheet(`<h3>כיוון ירושלים</h3><p>מחזיקים את הטלפון שטוח. החץ מצביע לכיוון ירושלים.</p>
    <div style="width:200px;height:200px;margin:0 auto 10px;border-radius:50%;background:#fff;box-shadow:var(--shadow);display:grid;place-items:center;position:relative">
      <span class="ms" id="needle" style="font-size:90px;color:var(--orange);transition:transform .2s">navigation</span></div>
    <p id="cstat" style="font-size:14px">מאתרים מיקום...</p>`, (sh) => {
    const JER = [31.7781, 35.2360];
    let bearing = null;
    navigator.geolocation && navigator.geolocation.getCurrentPosition((p) => {
      const toR = (d) => (d * Math.PI) / 180, [la1, lo1] = [toR(p.coords.latitude), toR(p.coords.longitude)], [la2, lo2] = [toR(JER[0]), toR(JER[1])];
      const y = Math.sin(lo2 - lo1) * Math.cos(la2), x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(lo2 - lo1);
      bearing = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
      $("#cstat", sh).textContent = "סובבו את הטלפון עד שהחץ פונה למעלה";
    }, () => ($("#cstat", sh).textContent = "צריך הרשאת מיקום כדי למצוא את הכיוון"));
    const on = (e) => {
      const heading = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null);
      if (heading == null || bearing == null) return;
      const n = $("#needle", sh); if (n) n.style.transform = `rotate(${bearing - heading}deg)`;
    };
    addEventListener("deviceorientationabsolute", on); addEventListener("deviceorientation", on);
  });
}

/* ---------- loaders ---------- */
async function* chapters(book, from, to, heBook) {
  for (let c = from; c <= to; c++) {
    const t = await getText(`${book}.${c}`, TANAKH_VERSION);
    yield { title: `${heBook} ${heNum(c)}`, big: from === to, ref: `${book}.${c}`, segments: t.segments, verses: true };
  }
}
async function* refList(refs) {
  for (const r of refs) {
    const t = await getText(r, TANAKH_VERSION);
    const m = r.match(/^Psalms\.(\d+)(?:\.(\d+))?/);
    yield { title: `תהילים ${heNum(+m[1])}`, ref: r, segments: t.segments, verses: true, offset: m[2] ? +m[2] - 1 : 0 };
  }
}
export function openPsalm(n, doneId) {
  openReader({ title: `תהילים ${heNum(n)}`, load: () => chapters("Psalms", n, n, "תהילים"), doneId,
    onNext: n < 150 ? () => { back(); setTimeout(() => openPsalm(n + 1), 50); } : null, nextLabel: n < 150 ? `הפרק הבא · תהילים ${heNum(n + 1)}` : "" });
}

/* ====================== HOME CARD ACTIONS ====================== */
export function openCard(c) {
  const a = c.action;
  if (a === "modeh") return openModeh();
  if (a === "tefillin") return openTefillin();
  if (a === "tehillim:yomi") { const t = tehillimToday(); return openReader({ title: `תהילים יומי · ${t.label}`, load: () => refList(t.refs), doneId: c.id }); }
  if (a === "tehillim:ishi") return openPsalm((+S.age || 20) + 1, c.id);
  if (a.startsWith("siddur:")) { const p = NUSACH_PATHS[nusach()][a.slice(7)]; return openSiddurPath(p.path, { doneId: c.id, he: c.title, skip: p.skip }); }
}
function openModeh() {
  push((el) => {
    el.innerHTML = `<div class="topbar"><button class="ib" data-b>${icon("chevron_right")}</button><div class="t">מודה אני</div></div>
      <div style="min-height:calc(100% - 160px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 24px;text-align:center">
        <span class="ms" style="font-size:54px;color:#F4A261">wb_twilight</span>
        <div style="font-family:var(--serif);font-size:31px;line-height:1.75;color:var(--navy);margin:14px 0 16px;font-weight:500">
          מוֹדֶה אֲנִי לְפָנֶיךָ<br>מֶלֶךְ חַי וְקַיָּם<br>שֶׁהֶחֱזַרְתָּ בִּי נִשְׁמָתִי<br>בְּחֶמְלָה.<br>רַבָּה אֱמוּנָתֶךָ.</div>
        <div class="muted" style="font-size:14px">${S.gender === "woman" ? "אומרים מוֹדָה אֲנִי" : "אמור לאט, עוד במיטה"}</div></div>
      <div class="bottom-cta"><button class="btn sq" style="background:#F4A261">אמרתי, בוקר טוב</button></div>`;
    $("[data-b]", el).onclick = back;
    $(".bottom-cta .btn", el).onclick = () => { markDone("modeh"); toast("בוקר טוב!"); back(); };
  }, { anim: "fade" });
}

/* ====================== SIDDUR ====================== */
// Every nusach opens its own siddur. Paths are the siddur's section names joined with " > ".
export const nusach = () => (NUSACHIM[S.nusach] ? S.nusach : "sefard");
function findPath(idx, path) {
  let n = idx.schema;
  for (const p of path.split(" > ")) { n = (n.nodes || []).find((c) => (c.title || "").trim() === p.trim()); if (!n) return null; }
  return n;
}
// All readable pieces under a section, in order; sub-sections become headings.
function flatten(node, ref, skip = [], out = []) {
  for (const c of node.nodes) {
    if (skip.includes((c.title || "").trim())) continue;
    const r = `${ref}, ${c.title.trim()}`;
    if (c.nodes) { out.push({ title: c.heTitle, big: true, heading: true }); flatten(c, r, [], out); }
    else out.push({ title: c.heTitle, ref: r });
  }
  return out;
}
// fetch many pieces a few at a time, hand them back in order
function pooled(items, n = 6) {
  const res = items.map(() => { let ok; const p = new Promise((r) => (ok = r)); return { p, ok }; });
  let i = 0;
  const work = async () => { while (i < items.length) { const k = i++; const it = items[k];
    res[k].ok(it.heading ? it : await getText(it.ref).then((t) => ({ ...it, segments: t.segments })).catch(() => ({ ...it, segments: [], failed: true }))); } };
  for (let w = 0; w < n; w++) work();
  return res.map((r) => r.p);
}
export async function openSiddurPath(path, { doneId, he, skip = [], list = false } = {}) {
  const key = nusach();
  const idx = await getSiddurIndex(key).catch(() => null);
  if (!idx) return toast("אין חיבור לאינטרנט");
  const node = findPath(idx, path); if (!node) return toast("לא נמצא בנוסח הזה");
  const base = `${siddurBase(key)}, ${path.split(" > ").map((x) => x.trim()).join(", ")}`;
  const title = he || node.heTitle;
  if (list && node.nodes) {
    return push((el) => {
      el.innerHTML = `<div class="topbar"><button class="ib" data-b>${icon("chevron_right")}</button><div class="t">${esc(title)}</div></div>
        <div class="pad" style="padding-top:14px;padding-bottom:30px">${node.nodes.map((n, i) => `<button class="li-card" data-i="${i}"><span class="sq-icon" style="width:34px;height:34px;background:var(--orange-soft);color:var(--orange-ink)">${icon("menu_book")}</span>
          <span class="lbl">${esc(n.heTitle)}</span>${icon("chevron_left", "chev")}</button>`).join("")}</div>`;
      $("[data-b]", el).onclick = back;
      el.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) openSiddurPath(`${path} > ${node.nodes[+b.dataset.i].title.trim()}`); };
    });
  }
  openReader({ title, compass: true, toc: !!node.nodes, doneId, load: async function* () {
    if (!node.nodes) { const t = await getText(base); yield { ref: base, segments: t.segments }; return; }
    let missed = 0;
    for (const p of pooled(flatten(node, base, skip))) {
      const s = await p;
      if (s.heading) { yield { title: s.title, big: true, segments: [] }; continue; }
      if (s.failed) missed++;
      // some siddurim (Edot HaMizrach) print their own titles inside the text: then skip ours
      if (s.segments.length) yield { title: /^\s*<big/.test(s.segments[0]) ? "" : s.title, ref: s.ref, segments: s.segments };
    }
    if (missed) toast("חלק מהקטעים לא נטענו. אפשר לפתוח שוב");
  } });
}
// kept for older links: a top-level section of the current siddur
export const openSiddurNode = (enTitle, doneId, he) => openSiddurPath(enTitle, { doneId, he });

export function nusachSheet(onDone) {
  sheet(`<h3>באיזה נוסח ${S.gender === "woman" ? "את מתפללת" : "אתה מתפלל"}?</h3><p>הסידור, התפילות בבית והברכות יוצגו לפי הנוסח שתבחר.</p>
    <div class="list">${NUSACH_ORDER.map((k) => `<button class="li" data-n="${k}" style="height:58px"><span class="lbl"><b style="display:block;color:var(--navy)">נוסח ${NUSACHIM[k].name}</b><span class="muted" style="font-size:13px">${NUSACHIM[k].desc}</span></span>
      ${nusach() === k ? `<span class="ms" style="color:var(--orange)">check_circle</span>` : ""}</button>`).join("")}</div>`, (sh, close) => {
    sh.onclick = (e) => { const b = e.target.closest("[data-n]"); if (!b) return;
      S.nusach = b.dataset.n; save(); close(); toast(`הנוסח עודכן: ${NUSACHIM[S.nusach].name}`); onDone && onDone(); };
  });
}

function siddurTab(el) {
  const key = nusach(), menu = SIDDUR_MENUS[key];
  const SID_ICON_BG = (g) => `background:${g.tint};color:${g.ink}`;
  el.innerHTML = `<div class="pad" style="padding-top:22px;padding-bottom:30px">
    <div style="display:flex;align-items:center;justify-content:space-between;margin:8px 4px 18px"><h1 class="h-page" style="margin:0">סידור</h1>
      <button data-a="nusach" style="display:flex;align-items:center;gap:2px;padding:6px 10px 6px 12px;border-radius:16px;background:var(--card);box-shadow:var(--shadow);color:var(--navy);font-size:14px;font-weight:600">נוסח ${NUSACHIM[key].name}<span class="ms" style="font-size:20px">expand_more</span></button></div>
    <button class="li-card" data-a="brachot" style="min-height:76px;padding:0 12px 0 15px"><span class="sq-icon" style="width:52px;height:52px;border-radius:13px;background:#FCE7CE;position:relative;overflow:hidden">
      <img src="img/fluent/red_apple.png" style="position:absolute;width:24px;top:6px;right:5px"><img src="img/fluent/grapes.png" style="position:absolute;width:24px;bottom:4px;left:5px"><img src="img/fluent/tangerine.png" style="position:absolute;width:20px;bottom:6px;right:8px"></span>
      <span class="lbl"><b style="display:block;font-size:17px;color:var(--navy)">מה מברכים?</b><span class="muted" style="font-size:14px">מדריך פשוט לברכות על אוכל</span></span>${icon("chevron_left", "chev")}</button>
    ${Object.entries(menu).filter(([, items]) => items.length).map(([gk, items]) => { const g = SIDDUR_GROUP_STYLE[gk]; return `<div class="group-h"><span class="sq-icon" style="${SID_ICON_BG(g)}">${icon(g.icon)}</span><span class="h-sec">${g.title}</span></div>
      <div class="list">${items.map(([path, ic, o], i) => `<button class="li" data-g="${gk}" data-i="${i}"><span class="sq-icon" style="${SID_ICON_BG(g)}">${icon(ic)}</span><span class="lbl" data-p="${esc(path)}">${o && o.he ? esc(o.he) : "…"}</span>${icon("chevron_left", "chev")}</button>`).join("")}</div>`; }).join("")}
    </div>`;
  getSiddurIndex(key).then((idx) => {
    $$("[data-p]", el).forEach((s) => { if (s.textContent !== "…") return; const n = findPath(idx, s.dataset.p); if (n) s.textContent = n.heTitle; else s.closest(".li").remove(); });
  }).catch(() => $$("[data-p]", el).forEach((s) => { if (s.textContent === "…") s.textContent = s.dataset.p.split(" > ").pop(); }));
  el.onclick = (e) => {
    const b = e.target.closest("[data-g],[data-a]"); if (!b) return;
    if (b.dataset.a === "brachot") return openBrachot();
    if (b.dataset.a === "nusach") return nusachSheet(() => siddurTab(el));
    const [path, , o = {}] = menu[b.dataset.g][+b.dataset.i];
    openSiddurPath(path, { he: o.he, skip: o.skip, list: o.list });
  };
}

/* ====================== TEHILLIM TAB ====================== */
function tehillimTab(el) {
  const age = (+S.age || 20) + 1;
  el.innerHTML = `<div class="pad" style="padding-top:22px;padding-bottom:30px"><h1 class="h-page" style="margin:8px 4px 20px">תהילים</h1>
    <button class="li-card" data-a="age" style="min-height:86px"><span class="lbl"><span class="muted" style="font-size:14px">הפרק שלך לפי הגיל</span><b style="display:block;font-size:20px;color:var(--navy);margin-top:4px">פרק ${heNum(age)}</b></span>${icon("chevron_left", "chev")}</button>
    <button class="li-card" data-a="name" style="min-height:86px"><span class="lbl"><span class="muted" style="font-size:14px">הפרק שלך לפי השם</span><b style="display:block;font-size:17px;color:var(--navy);margin-top:4px">${esc(S.name || "הוסף שם")}</b></span><span data-a="edit-name" style="color:var(--orange-ink);padding:8px">${icon("edit", "o")}</span></button>
    <button class="li-card" data-a="hl" style="min-height:70px"><span class="lbl" style="font-size:18px;font-weight:700;color:var(--navy)">ההדגשות שלך</span>${icon("chevron_left", "chev")}</button>
    <button class="li-card" data-a="wall" style="min-height:70px"><span class="sq-icon" style="width:34px;height:34px;background:var(--orange-soft);color:var(--orange-ink)">${icon("wallpaper")}</span><span class="lbl" style="font-weight:600">טפט עם פסוק</span>${icon("chevron_left", "chev")}</button>
    <h2 class="h-sec" style="margin:22px 4px 12px;font-size:18px">כל הפרקים</h2>
    <div class="grid6">${Array.from({ length: 150 }, (_, i) => `<button data-p="${i + 1}">${heNum(i + 1)}</button>`).join("")}</div></div>`;
  el.onclick = (e) => {
    const p = e.target.closest("[data-p]"); if (p) return openPsalm(+p.dataset.p);
    const b = e.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a;
    if (a === "age") openPsalm(age);
    if (a === "edit-name") { e.stopPropagation(); return editName(() => tehillimTab(el)); }
    if (a === "name") { if (!nameLetters(S.name).length) return editName(() => tehillimTab(el)); openNamePsalm(); }
    if (a === "hl") openHighlights();
    if (a === "wall") openWallpaper();
  };
}
function openNamePsalm() {
  const L = nameLetters(S.name);
  openReader({ title: `תהילים לפי השם · ${S.name}`, load: async function* () {
    const t = await getText("Psalms.119", TANAKH_VERSION);
    for (const l of L) { const v = verses119ForLetter(l); yield { title: `${l} · פסוקים ${heNum(v.from)}-${heNum(v.to)}`, ref: `Psalms.119.${v.from}-${v.to}`, segments: t.segments.slice(v.from - 1, v.to), verses: true, offset: v.from - 1 }; }
  } });
}
function editName(done) {
  sheet(`<h3>השם העברי שלך</h3><input class="name-in" id="nm2" value="${esc(S.name)}" style="margin:14px 0 18px"><button class="btn" id="svn">שמירה</button>`, (sh, close) => {
    const i = $("#nm2", sh); setTimeout(() => i.focus(), 200);
    $("#svn", sh).onclick = () => { S.name = i.value.trim(); save(); close(); done && done(); };
  });
}
function openHighlights() {
  push((el) => {
    el.innerHTML = `<div class="topbar"><button class="ib" data-b>${icon("chevron_right")}</button><div class="t">ההדגשות שלך</div></div>
      <div class="pad" style="padding-top:12px;padding-bottom:30px">${S.highlights.length ? S.highlights.map((h) => `<div class="card" style="padding:14px 16px;margin-bottom:10px">
        <div class="muted" style="font-size:13px;margin-bottom:6px">${esc(h.title || "")}</div><div style="font-family:var(--serif);font-size:19px;line-height:1.7;background:rgba(255,214,102,.35);border-radius:6px;padding:2px 4px">${esc(h.text)}</div></div>`).join("")
        : `<div class="center muted" style="padding:80px 20px;line-height:1.6">עוד אין הדגשות.<br>בזמן קריאה, לחצו על כפתור הצבעים ואז על פסוק כדי לסמן אותו.</div>`}</div>`;
    $("[data-b]", el).onclick = back;
  });
}

/* ====================== TANAKH TAB ====================== */
function tanakhTab(el) {
  const pos = S.tanakhPos || { book: "Genesis", he: "בראשית", ch: 1, max: 50 };
  el.innerHTML = `<div style="position:sticky;top:0;z-index:5;padding:14px 0 8px;display:flex;justify-content:center;background:linear-gradient(180deg,var(--bg-top),rgba(244,211,184,0))">
      <button id="pick" style="background:rgba(255,255,255,.55);padding:8px 16px;border-radius:20px;font-weight:700;font-size:17px;color:var(--navy);display:flex;align-items:center;gap:4px">${esc(pos.he)} ${heNum(pos.ch, false)}${icon("expand_more", "o")}</button></div>
    <div id="rd"></div>`;
  const rd = $("#rd", el);
  openReader({ title: `${pos.he} ${heNum(pos.ch)}`, root: rd, load: () => chapters(pos.book, pos.ch, pos.ch, pos.he), keyRef: true,
    onNext: () => { const n = nextChapter(pos); S.tanakhPos = n; save(); tanakhTab(el); el.scrollTop = 0; },
    nextLabel: (() => { const n = nextChapter(pos); return `הפרק הבא · ${n.he} ${heNum(n.ch, false)}`; })() });
  $("#pick", el).onclick = () => tanakhPicker((p) => { S.tanakhPos = p; save(); tanakhTab(el); el.scrollTop = 0; });
}
function nextChapter(p) {
  if (p.ch < p.max) return { ...p, ch: p.ch + 1 };
  const all = TANAKH.flatMap(([, b]) => b);
  const i = all.findIndex((b) => b[0] === p.book), n = all[(i + 1) % all.length];
  return { book: n[0], he: n[1], ch: 1, max: n[2] };
}
function tanakhPicker(onPick) {
  sheet(`<h3>בחירת ספר</h3>${TANAKH.map(([sec, books]) => `<div class="h-sec" style="margin:16px 4px 8px">${sec}</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px">${books.map((b) => `<button class="chip" style="flex:none;padding:0 14px;height:38px;--c:var(--orange-ink);border-width:1.5px" data-b="${b[0]}">${b[1]}</button>`).join("")}</div>`).join("")}`, (sh, close) => {
    sh.onclick = (e) => {
      const b = e.target.closest("[data-b]"), c = e.target.closest("[data-c]");
      if (b) {
        const book = TANAKH.flatMap(([, x]) => x).find((x) => x[0] === b.dataset.b);
        sh.innerHTML = `<div class="grab"></div><h3>${book[1]}</h3><div class="grid6" style="margin-top:12px">${Array.from({ length: book[2] }, (_, i) => `<button data-c="${i + 1}">${heNum(i + 1, false)}</button>`).join("")}</div>`;
        sh.dataset.book = JSON.stringify(book);
      } else if (c) { const book = JSON.parse(sh.dataset.book); close(); onPick({ book: book[0], he: book[1], ch: +c.dataset.c, max: book[2] }); }
    };
  });
}
export function openParasha(p) {
  // p.ref like "Genesis 47:28-50:26"
  const m = (p.ref || "").match(/^(.+?) (\d+):(\d+)-(\d+):(\d+)$/);
  if (!m) return;
  const [, book, c1, v1, c2] = m;
  const he = (TANAKH.flatMap(([, b]) => b).find((b) => b[0] === book) || [])[1] || book;
  openReader({ title: `פרשת ${p.displayValue.he}`, load: async function* () {
    for (let c = +c1; c <= +c2; c++) {
      const t = await getText(`${book}.${c}`, TANAKH_VERSION);
      let segs = t.segments, off = 0;
      if (c === +c1) { segs = segs.slice(+v1 - 1); off = +v1 - 1; }
      if (c === +c2) { const end = +m[5]; segs = segs.slice(0, end - off); }
      yield { title: `${he} ${heNum(c)}`, big: c === +c1, ref: `${book}.${c}`, segments: segs, verses: true, offset: off };
    }
  } });
}

/* ====================== CHAT (free: Google Gemini free tier, key stays on the phone) ====================== */
const SYS = `אתה "${APP_NAME}", עוזר לימוד יהודי חם ופשוט באפליקציית תפילה ותהילים. ענה תמיד בעברית, בקצרה (עד 120 מילים), בטון חם ומכבד.
כשאתה מזכיר פרק תהילים כתוב "תהילים" ואז מספר הפרק באותיות עבריות עם גרשיים, למשל: תהילים כ"ג.
אתה עוזר AI ולא רב: בשאלות הלכה מעשיות אמור בעדינות שכדאי לשאול רב. אל תמציא מקורות.`;
async function pickModel(key) {
  if (S.geminiModel) return S.geminiModel;
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": key } });
  if (!r.ok) throw new Error("key");
  const d = await r.json();
  const ok = (d.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent") && /flash/.test(m.name) && !/(image|tts|audio|live|thinking|exp|preview|lite)/.test(m.name));
  ok.sort((a, b) => b.name.localeCompare(a.name, undefined, { numeric: true }));
  S.geminiModel = (ok[0] || {}).name || "models/gemini-2.5-flash"; save();
  return S.geminiModel;
}
async function askAI(history) {
  const key = S.geminiKey; if (!key) throw new Error("nokey");
  const model = await pickModel(key);
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/${model}:generateContent`, {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: SYS }] }, contents: history.slice(-12).map((m) => ({ role: m.role === "me" ? "user" : "model", parts: [{ text: m.text }] })),
      generationConfig: { temperature: 0.6, maxOutputTokens: 700 } }),
  });
  if (r.status === 429) throw new Error("quota");
  if (!r.ok) { if (r.status === 404) { S.geminiModel = ""; save(); } throw new Error("http " + r.status); }
  const d = await r.json();
  return ((d.candidates || [])[0]?.content?.parts || []).map((p) => p.text || "").join("").trim() || "לא הצלחתי לענות כרגע.";
}
const PS_RE = /תהילים\s+([א-ת]{1,3}["\u201D'\u05F3\u05F4]?[א-ת]?)/g;
function heToNum(s) { const v = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ל: 30, מ: 40, נ: 50, ס: 60, ע: 70, פ: 80, צ: 90, ק: 100, ר: 200, ש: 300, ת: 400 };
  return [...s.replace(/[^א-ת]/g, "")].reduce((t, c) => t + (v[c] || 0), 0); }
function linkify(text) {
  return esc(text).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(PS_RE, (m, n) => { const k = heToNum(n); return k >= 1 && k <= 150 ? `<span class="ref" data-ps="${k}">${m}</span>` : m; });
}
function chatTab(el, firstQ) {
  const renderMsgs = () => S.chat.map((m) => `<div class="bub ${m.role}">${m.role === "ai" ? linkify(m.text) : esc(m.text)}</div>`).join("");
  el.innerHTML = `<div class="pad" style="padding-top:22px;padding-bottom:110px;min-height:100%;display:flex;flex-direction:column">
      <div class="row" style="justify-content:space-between;margin:8px 4px 4px"><h1 class="h-page">שאל שאלה</h1>
        <span>${S.chat.length ? `<button class="ib" data-a="clear" style="color:var(--navy);padding:6px">${icon("delete", "o")}</button>` : ""}<button data-a="key" style="color:var(--navy);padding:6px">${icon("tune")}</button></span></div>
      <div class="muted" style="font-size:14.5px;margin:0 4px 18px">עוזר AI, לא רב. לשאלות הלכתיות פנו לרב</div>
      ${S.chat.length ? `<div id="msgs" style="display:flex;flex-direction:column">${renderMsgs()}</div>` :
      `<div class="bgrid" style="margin-top:4px">${CHAT_SUGGESTIONS.map((s) => `<button class="card" data-q="${esc(s.text)}" style="min-height:72px;display:flex;align-items:center;gap:10px;padding:10px 12px;text-align:right;font-size:14px;font-weight:500;color:var(--ink);line-height:1.4">
        <span class="sq-icon" style="width:28px;height:28px;border-radius:50%;background:var(--orange-soft);color:var(--orange-ink)"><span class="ms" style="font-size:16px">${s.icon}</span></span><span>${esc(s.text)}</span></button>`).join("")}</div>`}
    </div>
    <div style="position:fixed;z-index:6;left:15px;right:15px;bottom:calc(var(--nav-h) + 12px + var(--safe-b))">
      <form id="f" class="search" style="height:50px;border-radius:25px;padding:0 18px 0 7px;background:rgba(255,255,255,.95)">
        <input id="q" placeholder="שאל על תהילים, תפילות..." autocomplete="off" enterkeyhint="send">
        <button style="width:34px;height:34px;border-radius:50%;background:#6B7385;color:#fff;display:grid;place-items:center">${icon("arrow_upward")}</button></form></div>`;
  const scrollEnd = () => { const sc = el; sc.scrollTop = sc.scrollHeight; };
  scrollEnd();
  const send = async (q) => {
    q = q.trim(); if (!q) return;
    if (!S.geminiKey) return keySheet(() => send(q));
    if (!S.seenAiNote) return aiNote(() => send(q));
    S.chat.push({ role: "me", text: q }); save(); chatTab(el);
    const box = $("#msgs", el); const typing = document.createElement("div"); typing.className = "bub ai"; typing.textContent = "...";
    box.appendChild(typing); scrollEnd();
    try { const a = await askAI(S.chat); S.chat.push({ role: "ai", text: a }); }
    catch (e) {
      const msg = e.message === "quota" ? "הגעת למגבלה החינמית של גוגל לרגע זה. נסו שוב בעוד דקה." : e.message === "key" ? "המפתח לא תקין. בדקו אותו בהגדרות הצ'אט." : "אין חיבור כרגע. נסו שוב.";
      S.chat.push({ role: "ai", text: msg });
    }
    save(); chatTab(el);
  };
  $("#f", el).onsubmit = (e) => { e.preventDefault(); send($("#q", el).value); };
  el.onclick = (e) => {
    const q = e.target.closest("[data-q]"); if (q) return send(q.dataset.q);
    const ps = e.target.closest("[data-ps]"); if (ps) return openPsalm(+ps.dataset.ps);
    const a = e.target.closest("[data-a]"); if (!a) return;
    if (a.dataset.a === "key") keySheet();
    if (a.dataset.a === "clear") { S.chat = []; save(); chatTab(el); }
  };
  if (firstQ) send(firstQ);
}
function aiNote(then) {
  sheet(`<div class="halo">${icon("auto_awesome")}</div><h3>רגע לפני שמתחילים</h3>
    <p>${APP_NAME} משתמשת בעוזר AI ללימוד. הוא לא רב, והוא עלול לפעמים לטעות. לשאלות הלכתיות מומלץ לפנות לרב.</p><button class="btn sq" id="ok">הבנתי</button>`, (sh, close) => {
    $("#ok", sh).onclick = () => { S.seenAiNote = true; save(); close(); then && then(); };
  });
}
function keySheet(then) {
  sheet(`<div class="halo">${icon("key")}</div><h3>חיבור הצ'אט (חינם)</h3>
    <p style="text-align:right">הצ'אט עובד עם Gemini של גוגל, בחינם:<br>1. נכנסים ל-<b>aistudio.google.com/apikey</b> עם חשבון גוגל.<br>2. לוחצים "Create API key" ומעתיקים.<br>3. מדביקים כאן.<br>
    <span style="font-size:13.5px">המפתח נשמר רק בטלפון שלך. השאלות נשלחות ישירות לגוגל. בשכבה החינמית גוגל עשויה להשתמש בשאלות לשיפור השירות, אז לא לכתוב פרטים אישיים.</span></p>
    <input class="name-in" id="k" value="${esc(S.geminiKey)}" placeholder="הדבקת מפתח" style="font-size:15px;font-weight:500;direction:ltr;margin-bottom:14px">
    <button class="btn sq" id="sv">שמירה</button>`, (sh, close) => {
    $("#sv", sh).onclick = async () => {
      const k = $("#k", sh).value.trim(); S.geminiKey = k; S.geminiModel = ""; save();
      if (!k) return close();
      $("#sv", sh).textContent = "בודק...";
      try { await pickModel(k); close(); toast("הצ'אט מחובר"); then && then(); }
      catch { $("#sv", sh).textContent = "שמירה"; toast("המפתח לא עובד, בדקו שהועתק נכון"); }
    };
  });
}
export function openAsk(q) { setTab("chat"); setTimeout(() => { const el = $(".screen.tabbed"); chatTab(el, q); }, 30); }

/* ====================== SETTINGS ====================== */
export const APP_VERSION = "1.1.0";
const THEMES = [["shachar", "שחר", "#FFF7EF", "#E99A5F", "#4B5B78"], ["layla", "לילה", "#1A2236", "#E9B45A", "#C9CEDA"],
  ["pricha", "פריחה", "#FDEEF2", "#D95F88", "#9C8E95"], ["klaf", "קלף", "#F1E4CF", "#AF763E", "#8B6B4E"]];
const LAYOUTS = [["lines", "שורה לכל פסוק"], ["flow", "רציף"]];
const WIDGET_CONTENT = [["tehillim", "תהילים"], ["wisdom", "דברי חוכמה"], ["both", "תהילים ודברי חוכמה"]];

// small menu that opens next to the tapped value (like Android's dropdowns)
function popMenu(anchor, items, cur, pick) {
  $$(".popmenu-back").forEach((x) => x.remove());
  const back = document.createElement("div"); back.className = "popmenu-back";
  const r = anchor.getBoundingClientRect();
  back.innerHTML = `<div class="popmenu" style="left:${Math.max(8, r.left)}px;top:${r.bottom + 4}px">${items.map(([v, t]) => `<button data-v="${v}" class="${v === cur ? "on" : ""}">${esc(t)}</button>`).join("")}</div>`;
  document.body.appendChild(back);
  const m = $(".popmenu", back), mr = m.getBoundingClientRect();
  if (mr.bottom > innerHeight - 10) m.style.top = `${r.top - mr.height - 4}px`;
  back.onclick = (e) => { const b = e.target.closest("[data-v]"); back.remove(); if (b) pick(b.dataset.v); };
}

export function openSettings() {
  push((el) => {
    const row = (a, ic, label, val, kind = "nav") => `<button class="srow" data-a="${a}"><span class="sic">${icon(ic)}</span><span class="lbl">${label}</span>
      ${kind === "menu" ? `<span class="sval menu">${icon("unfold_more")}${esc(val)}</span>` : kind === "toggle" ? `<span class="sw ${val ? "on" : ""}"><i></i></span>` : `<span class="sval">${val ? `<span>${esc(val)}</span>` : ""}${icon("chevron_left")}</span>`}</button>`;
    const draw = () => {
      const R = S.rem || {}; const th = THEMES.find((t) => t[0] === (S.theme || "shachar")) ? (S.theme || "shachar") : "shachar";
      el.innerHTML = `<div class="topbar blur"><button class="ib" data-b>${icon("chevron_right")}</button></div>
      <div class="pad settings" style="padding-bottom:40px">
        <h1 class="h-page" style="margin:2px 4px 16px">הגדרות</h1>
        <div class="share-card"><div class="t">${icon("auto_awesome")}שתף את האפליקציה</div>
          <p>מכיר מישהו שזה יכול לחזק? שלח לו קישור. בלי מנויים ובלי פרסומות.</p><button data-a="share">לשיתוף האפליקציה</button></div>
        <div class="slabel">מראה</div>
        <div class="themes">${THEMES.map(([k, n, bg, ac, bar]) => `<button data-theme-pick="${k}" class="${k === th ? "on" : ""}" style="--tb:${bg};--ta:${ac};--tl:${bar}">
          <span class="tprev"><i class="dot"></i><i class="b1"></i><i class="b2"></i><i class="b3"></i>${k === th ? `<span class="tchk">${icon("check")}</span>` : ""}</span><span class="tn">${n}</span></button>`).join("")}</div>
        <div class="slabel">אישי</div>
        <div class="scard">${row("name", "badge", "שם", S.name || "-")}${row("age", "cake", "גיל", String(S.age))}${row("gender", "wc", "מגדר", S.gender === "woman" ? "אישה" : "גבר", "menu")}</div>
        <div class="slabel">תפילה</div>
        <div class="scard">${row("nusach", "auto_stories", "נוסח", NUSACHIM[nusach()].name, "menu")}</div>
        <div class="slabel">התראות</div>
        <div class="scard">${row("remToggle", "notifications", "תזכורות יומיות", R.on !== false, "toggle")}${row("rem", "schedule", "זמני התראות", "")}</div>
        <div class="slabel">אפליקציה</div>
        <div class="scard">${row("lang", "translate", "שפה", "עברית", "menu")}${row("font", "format_size", "גודל גופן לקריאה", `${Math.round(22 * (S.fontScale || 1))}pt`)}
          ${row("layout", "format_align_right", "פריסת הפסוקים", (LAYOUTS.find((l) => l[0] === S.layout) || LAYOUTS[0])[1], "menu")}</div>
        <div class="slabel">ווידג'ט</div>
        <div class="scard">${row("widgets", "widgets", "גלריית הווידג'טים", "")}${row("wcontent", "widgets", "תוכן הווידג'ט", (WIDGET_CONTENT.find((w) => w[0] === S.widgetContent) || WIDGET_CONTENT[2])[1], "menu")}</div>
        <p class="snote">בחרו מה יציג ווידג'ט ההשראה היומית: פסוקי תהילים, דברי חוכמה אחרים, או את שניהם. העדכון עשוי לקחת רגע.</p>
        <div class="slabel">עוד</div>
        <div class="scard">${row("kab", "front_hand", "הקבלות שלי", "")}${row("key", "chat", "חיבור הצ'אט (Gemini)", S.geminiKey ? "מחובר" : "לא מחובר")}</div>
        <div class="slabel">משפטי</div>
        <div class="scard">${row("privacy", "description", "פרטיות", "")}${row("sources", "description", "מקורות ורישיונות", "")}</div>
        <div class="slabel">אודות</div>
        <div class="scard"><div class="srow"><span class="sic">${icon("info")}</span><span class="lbl">גרסה</span><span class="sval"><span class="num">${APP_VERSION}</span></span></div></div>
        <div class="scard" style="margin-top:14px"><button class="srow" data-a="reset" style="color:#C0503A"><span class="sic" style="background:#FBE3DE;color:#C0503A">${icon("restart_alt")}</span><span class="lbl">איפוס והתחלה מחדש</span></button></div>
      </div>`;
    };
    draw();
    const redrawAll = () => { draw(); refreshRoot(); };
    el.onclick = (e) => {
      if (e.target.closest("[data-b]")) return back();
      const t = e.target.closest("[data-theme-pick]");
      if (t) { S.theme = t.dataset.themePick; save(); import("./app.js").then((m) => m.applyTheme()); return redrawAll(); }
      const b = e.target.closest("[data-a]"); if (!b) return;
      const a = b.dataset.a, val = $(".sval", b) || b;
      if (a === "share") { const url = "https://haimam89.github.io/siddur-app/"; if (navigator.share) navigator.share({ title: APP_NAME, text: `${APP_NAME}: סידור, תהילים ותפילות`, url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => toast("הקישור הועתק")); }
      if (a === "name") editName(draw);
      if (a === "age") sheet(`<h3>גיל</h3><input class="name-in num" id="ag" type="number" inputmode="numeric" value="${S.age}" style="margin:12px 0 16px"><button class="btn" id="s">שמירה</button>`, (sh, c) => {
        $("#s", sh).onclick = () => { const v = +$("#ag", sh).value; if (v > 0 && v < 130) { S.age = v; save(); } c(); redrawAll(); }; });
      if (a === "gender") popMenu(val, [["man", "גבר"], ["woman", "אישה"]], S.gender, (v) => { S.gender = v; save(); redrawAll(); });
      if (a === "nusach") popMenu(val, NUSACH_ORDER.map((k) => [k, NUSACHIM[k].name]), nusach(), (v) => { S.nusach = v; save(); toast(`הנוסח עודכן: ${NUSACHIM[v].name}`); redrawAll(); });
      if (a === "remToggle") { S.rem = S.rem || {}; S.rem.on = S.rem.on === false; save(); import("./extras.js").then((m) => m.scheduleReminders()); draw(); }
      if (a === "rem") import("./extras.js").then((m) => m.openReminders());
      if (a === "lang") popMenu(val, [["he", "עברית"]], "he", () => {});
      if (a === "font") fontSheet(document.documentElement, draw);
      if (a === "layout") popMenu(val, LAYOUTS, S.layout || "lines", (v) => { S.layout = v; save(); draw(); });
      if (a === "widgets") import("./widgets.js").then((m) => m.openWidgetGallery());
      if (a === "wcontent") popMenu(val, WIDGET_CONTENT, S.widgetContent || "both", (v) => { S.widgetContent = v; save(); draw(); import("./widgets.js").then((m) => m.syncWidgets()); });
      if (a === "kab") import("./extras.js").then((m) => m.openMyKabbalot());
      if (a === "key") keySheet(draw);
      if (a === "privacy") sheet(`<h3>פרטיות</h3><p style="text-align:right">כל מה שתכניס לאפליקציה (שם, גיל, רצף, קבלות, הדגשות ושיחות) נשמר רק בטלפון שלך. אין חשבון ואין שרת שלנו.<br><br>טקסטי התפילות נטענים מספריא (Sefaria). אם חיברת את הצ'אט, השאלות נשלחות ל-Google Gemini עם המפתח שלך.</p>`);
      if (a === "sources") sheet(`<h3>מקורות ורישיונות</h3><p style="text-align:right">טקסטים: ספריא (Sefaria). סידור ספרד ואשכנז: מצודה (CC-BY). עדות המזרח: מהדורת Shaliehsaboo (CC0). תנ"ך עם ניקוד (נחלת הכלל).<br><br>איורים: Microsoft Fluent Emoji (MIT). אייקונים: Material Symbols (Apache 2.0).</p>`);
      if (a === "reset") sheet(`<h3>לאפס הכל?</h3><p>הרצף, הקבלות, ההדגשות והשיחות יימחקו.</p><button class="btn" id="y" style="background:#C0503A">כן, לאפס</button>`, (sh) => {
        $("#y", sh).onclick = () => { localStorage.clear(); location.reload(); }; });
    };
  });
}

/* ====================== TABS ====================== */
export function registerTabs() {
  registerTab("siddur", siddurTab);
  registerTab("tehillim", tehillimTab);
  registerTab("tanakh", tanakhTab);
  registerTab("chat", (el) => chatTab(el));
}
