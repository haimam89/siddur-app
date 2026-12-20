// Home-screen widgets: the gallery in Settings and handing the pictures to the Android widgets.
// The app draws the coming days ahead of time, so the widgets keep changing (verse each day,
// encouragement through the day) even when the app is closed. Drawing is in widget-draw.js.
import { $, $$, esc, icon, toast, dayKey, addDays } from "./util.js";
import { S, save, push, back } from "./app.js";
import { WIDGETS, drawWidget, normLook, pickerRows, libraryItems, LIB_CATS } from "./widget-draw.js";
export { WIDGETS };

const W = () => window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.Widgets;
const lookOf = (id) => normLook((S.widgetLooks || {})[id]);
const slotNow = () => Math.floor(new Date().getHours() / 4);

/* ---------- gallery (Settings > גלריית הווידג'טים) ---------- */
export function openWidgetGallery() {
  push((el) => {
    el.innerHTML = `<div class="topbar blur"><button class="ib" data-b>${icon("chevron_right")}</button><div class="t">ווידג'טים</div></div>
      <div class="pad" style="padding-bottom:40px">
        <p class="muted" style="font-size:13.5px;line-height:1.6;margin:0 4px 14px">פסוק, חיזוק או הרצף שלך על מסך הבית, עם הרקעים והפרחים של הטפט. בוחרים צבע ופרח לכל ווידג'ט.</p>
        ${WIDGETS.map((wd) => `<div class="wgcard" data-w="${wd.id}"><div class="wgprev ${wd.wide ? "wide" : ""}"><img alt=""></div>
          <b>${wd.title}</b><span class="muted">${wd.desc}</span>
          ${wd.id === "verse" || wd.id === "chizuk" ? `<button class="wgcontent" data-lib>${icon("menu_book")}<span class="wl">${contentLabel(wd.id)}</span>${icon("chevron_left")}</button>` : ""}
          <div class="wgpick">${pickerRows(lookOf(wd.id), wd.photo)}</div>
          <button class="btn sq" data-add>${icon("add")}הוסף למסך הבית</button></div>`).join("")}
      </div>`;
    const paint = async (card) => { const id = card.dataset.w; const c = await drawWidget(id, lookOf(id), S, new Date(), slotNow(), 2); $("img", card).src = c.toDataURL("image/png"); };
    $$(".wgcard", el).forEach(paint);
    refreshParasha().then(() => paint($('[data-w="parasha"]', el)));
    el.onclick = async (e) => {
      if (e.target.closest("[data-b]")) return back();
      const card = e.target.closest(".wgcard"); if (!card) return;
      const id = card.dataset.w, wd = WIDGETS.find((x) => x.id === id);
      if (e.target.closest("[data-lib]")) return openTextLibrary(id, () => { $("[data-lib] .wl", card).textContent = contentLabel(id); paint(card); });
      const pick = e.target.closest("[data-bg],[data-fl]");
      if (pick) {
        const l = lookOf(id);
        if (pick.dataset.bg) l.bg = pick.dataset.bg;
        if (pick.dataset.fl) l.fl = pick.dataset.fl === "none" ? null : pick.dataset.fl;
        S.widgetLooks = { ...(S.widgetLooks || {}), [id]: l }; save();
        $(".wgpick", card).innerHTML = pickerRows(l, wd.photo);
        paint(card); syncWidgets(true); return;
      }
      if (e.target.closest("[data-add]")) {
        const P = W();
        if (!P) { if (/iPhone|iPad/.test(navigator.userAgent)) location.href = "ios-widget/"; else toast("ווידג'טים זמינים באפליקציה לאנדרואיד ובאייפון"); return; }
        await pushFrames(id);
        const r = await P.pin({ type: id }).catch(() => ({ ok: false }));
        if (!r.ok) toast("לחיצה ארוכה על מסך הבית ← ווידג'טים ← הנשמה שלי");
      }
    };
  });
}

/* ---------- the library: choose what the verse / encouragement widget shows ---------- */
const chosen = (id) => (S.widgetTexts || {})[id] || [];
function contentLabel(id) {
  const n = chosen(id).length;
  return n === 0 ? "תוכן: מתחלף אוטומטית" : n === 1 ? "תוכן: משפט קבוע שבחרת" : `תוכן: ${n} משפטים שבחרת, מתחלפים`;
}
const clean = (x) => x.replace(/[|;~]/g, " ").replace(/\s+/g, " ").trim(); // keeps it safe for the iPhone parameter too
export function openTextLibrary(id, after) {
  const wd = WIDGETS.find((w) => w.id === id);
  let cat = "all", adding = false;
  const setChosen = (list) => { S.widgetTexts = { ...(S.widgetTexts || {}), [id]: list }; save(); after && after(); syncWidgets(); };
  push((el) => {
    function draw() {
      const sel = chosen(id), on = (it) => sel.some((x) => x.t === it.t);
      const items = libraryItems(S.customTexts || []).filter((it) => cat === "all" || it.cat === cat);
      el._items = items;
      el.innerHTML = `<div class="topbar blur"><button class="ib" data-b>${icon("chevron_right")}</button><div class="t">${wd.title} · ספרייה</div></div>
        <div class="pad" style="padding-bottom:40px">
          <div class="seg2"><button data-mode="auto" class="${sel.length ? "" : "on"}">מתחלף אוטומטית</button><button data-mode="mine" class="${sel.length ? "on" : ""}">רק מה שבחרתי${sel.length ? ` (${sel.length})` : ""}</button></div>
          <p class="muted libnote">${sel.length === 0 ? "הווידג'ט בוחר לבד משפט חדש כל יום. כדי לשלוט בו, בחרו מהרשימה: משפט אחד יוצג תמיד, כמה משפטים יתחלפו ביניהם." : sel.length === 1 ? "הווידג'ט יציג תמיד את המשפט שבחרתם. בחרו עוד כדי שיתחלפו." : `הווידג'ט יתחלף ${id === "chizuk" ? "במהלך היום" : "כל יום"} בין ${sel.length} המשפטים שבחרתם.`}</p>
          <div class="chips libcats">${LIB_CATS.map(([k, he]) => `<button data-cat="${k}" class="${cat === k ? "on" : ""}">${he}</button>`).join("")}</div>
          ${cat === "all" || cat === "mine" ? (adding
            ? `<div class="card libadd"><textarea id="nt" rows="3" placeholder="המשפט או הפסוק שלך"></textarea><input id="ns" placeholder="מקור (לא חובה), למשל תהלים כ״ג"><div class="row" style="gap:8px"><button class="btn" id="save">הוספה ובחירה</button><button class="btn outline" id="cancel">ביטול</button></div></div>`
            : `<button class="li-card libnew" data-new>${icon("add")}<span class="lbl">משפט משלך</span></button>`) : ""}
          <div class="lib">${items.length ? items.map((it, i) => `<div class="libitem ${on(it) ? "on" : ""}" data-i="${i}">
              <span class="lchk">${icon(on(it) ? "check_circle" : "radio_button_unchecked")}</span>
              <span class="ltxt"><span class="lt ${it.cat === "tehillim" || it.cat === "wisdom" ? "serif" : ""}">${esc(it.t)}</span>${it.s ? `<span class="ls">${esc(it.s)}</span>` : ""}</span>
              ${it.cat === "mine" ? `<button class="ib ldel" data-del="${i}" aria-label="מחיקה">${icon("delete")}</button>` : ""}</div>`).join("") : `<p class="muted center" style="margin-top:20px">עוד אין כאן משפטים</p>`}</div>
        </div>`;
      if (adding) setTimeout(() => $("#nt", el)?.focus(), 50);
    }
    el.onclick = (e) => {
      if (e.target.closest("[data-b]")) return back();
      const m = e.target.closest("[data-mode]");
      if (m) { if (m.dataset.mode === "auto") setChosen([]); else if (!chosen(id).length) toast("בחרו משפטים מהרשימה למטה"); return draw(); }
      const c = e.target.closest("[data-cat]"); if (c) { cat = c.dataset.cat; adding = false; return draw(); }
      if (e.target.closest("[data-new]")) { adding = true; return draw(); }
      if (e.target.closest("#cancel")) { adding = false; return draw(); }
      if (e.target.closest("#save")) {
        const t = clean($("#nt", el).value), s = clean($("#ns", el).value);
        if (!t) return toast("כתבו משפט");
        S.customTexts = [{ t, s }, ...(S.customTexts || []).filter((x) => x.t !== t)];
        setChosen([...chosen(id).filter((x) => x.t !== t), { t, s }]);
        adding = false; return draw();
      }
      const del = e.target.closest("[data-del]");
      if (del) { const it = el._items[+del.dataset.del];
        S.customTexts = (S.customTexts || []).filter((x) => x.t !== it.t);
        for (const k of Object.keys(S.widgetTexts || {})) S.widgetTexts[k] = S.widgetTexts[k].filter((x) => x.t !== it.t);
        save(); after && after(); syncWidgets(); return draw(); }
      const row = e.target.closest("[data-i]");
      if (row) { const it = el._items[+row.dataset.i], sel = chosen(id);
        setChosen(sel.some((x) => x.t === it.t) ? sel.filter((x) => x.t !== it.t) : [...sel, { t: it.t, s: it.s }]); return draw(); }
    };
    draw();
  });
}

/* ---------- hand the pictures to the phone ---------- */
async function framesFor(id) {
  const look = lookOf(id), today = new Date(), out = {};
  const png = async (d, slot) => (await drawWidget(id, look, S, d, slot, 3)).toDataURL("image/png").split(",")[1];
  if (id === "chizuk") { for (let i = 0; i < 3; i++) for (let s = 0; s < 6; s++) out[`${dayKey(addDays(today, i))}-${s}`] = await png(addDays(today, i), s); }
  else { const days = id === "parasha" ? 1 : id === "streak" ? 3 : 7; for (let i = 0; i < days; i++) out[dayKey(addDays(today, i))] = await png(addDays(today, i), 0); }
  return out;
}
async function pushFrames(id) { const P = W(); if (!P) return; await P.save({ type: id, frames: await framesFor(id) }); }

let syncTimer = null;
// redraw the widgets that are on the home screen (debounced)
export function syncWidgets(now = false) {
  const P = W(); if (!P) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(async () => {
    try {
      await refreshParasha();
      const { types = [] } = await P.installed();
      for (const t of types) await pushFrames(t);
    } catch (e) { console.warn("widgets", e); }
  }, now ? 50 : 2500);
}
async function refreshParasha() {
  try {
    const { getCalendar } = await import("./sefaria.js");
    const c = await getCalendar();
    if (c.parasha) { S.parashaCache = { name: c.parasha.displayValue.he.replace(/^פרשת\s*/, ""), at: Date.now() }; save(); }
  } catch {}
}
