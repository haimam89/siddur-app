// Home-screen widgets: the gallery in Settings and handing the pictures to the Android widgets.
// The app draws the coming days ahead of time, so the widgets keep changing (verse each day,
// encouragement through the day) even when the app is closed. Drawing is in widget-draw.js.
import { $, $$, icon, toast, dayKey, addDays } from "./util.js";
import { S, save, push, back } from "./app.js";
import { WIDGETS, drawWidget, normLook, pickerRows } from "./widget-draw.js";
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
