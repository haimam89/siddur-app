import { $, $$, esc, icon, heNum, toast } from "./util.js";
import { S, save, push, back, sheet, markDone, refreshRoot } from "./app.js";
import { KABBALOT, KABBALA_DAYS, TEFILLIN_STEPS, BRACHOT, FOODS, WALL_VERSES, APP_NAME, NUSACH_PATHS, WALL_PAPERS, WALL_SOFT, SPRIGS } from "./data.js";
import { getText, TANAKH_VERSION, clean, siddurBase } from "./sefaria.js";
import { isNative, syncReminders, askPermission, testReminder, remSettings, DAILY } from "./notify.js";

const topbar = (t, { close = false, center = false, extra = "" } = {}) =>
  `<div class="topbar"><button class="ib" data-b>${icon(close ? "close" : "chevron_right")}</button><div class="t ${center ? "center" : ""}">${esc(t)}</div>${extra}${center ? `<span style="width:40px"></span>` : ""}</div>`;

/* ====================== KABBALOT ====================== */
export function openKabbalaPicker() {
  push((el) => {
    const list = KABBALOT.filter((k) => !(k.men && S.gender === "woman"));
    el.innerHTML = `${topbar("בחירת קבלה", { close: true, center: true })}
      <div class="ktiles">${list.map((k) => `<button class="ktile" data-k="${k.id}" style="background:linear-gradient(135deg, ${k.color}, ${shade(k.color, 14)})">${icon(k.icon)}${esc(k.title)}</button>`).join("")}
        <button class="ktile dashed" data-k="custom">${icon("add_circle")}אחר: קבלה משלך</button></div>`;
    $("[data-b]", el).onclick = back;
    el.onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return;
      if (b.dataset.k === "custom") return customKabbala();
      openKabbalaDetail(KABBALOT.find((k) => k.id === b.dataset.k)); };
  }, { anim: "enter-up" });
}
function customKabbala() {
  sheet(`<h3>קבלה משלך</h3><input class="name-in" id="ct" placeholder="מה ${S.gender === "woman" ? "את לוקחת" : "אתה לוקח"} על עצמך?" style="font-size:17px;margin:12px 0 16px"><button class="btn" id="go">המשך</button>`, (sh, close) => {
    setTimeout(() => $("#ct", sh).focus(), 200);
    $("#go", sh).onclick = () => { const t = $("#ct", sh).value.trim(); if (!t) return; close(); openKabbalaDetail({ id: "custom", title: "קבלה אישית", icon: "auto_awesome", color: "#E99A5F", text: t }); };
  });
}
function openKabbalaDetail(k) {
  let days = 7, time = "08:00";
  push((el) => {
    const draw = () => {
      el.innerHTML = `${topbar(k.title)}
      <div class="pad" style="padding-top:8px;padding-bottom:40px;--c:${k.color}">
        <div style="border-radius:var(--r);padding:16px;color:#fff;display:flex;align-items:center;gap:14px;background:linear-gradient(90deg, ${k.color}, ${shade(k.color, 22)})">
          <span style="font-size:40px" class="ms">${k.icon}</span><div><div style="opacity:.9;font-size:14.5px">${S.gender === "woman" ? "אני לוקחת על עצמי" : "אני לוקח על עצמי"}</div>
          <div style="font-weight:700;font-size:18px;margin-top:2px">${esc(k.text)}</div></div></div>
        <div style="font-weight:600;color:var(--text2);margin:22px 2px 10px">למשך כמה זמן?</div>
        <div class="chips">${KABBALA_DAYS.map((d) => `<button class="chip ${d === days ? "on" : ""}" data-d="${d}">${d} ימים</button>`).join("")}</div>
        <div style="font-weight:600;color:var(--text2);margin:22px 2px 10px">שעת התזכורת</div>
        <label class="card" style="height:52px;display:flex;align-items:center;padding:0 16px;gap:10px">
          <span class="num" style="flex:1;font-size:19px;font-weight:700;color:var(--navy);direction:ltr;text-align:left" id="tv">${time}</span>
          <span class="ms" style="color:${k.color}">schedule</span><input type="time" id="ti" value="${time}" style="position:absolute;opacity:0;width:1px;height:1px"></label>
        <p class="muted" style="font-size:13.5px;margin:12px 2px">לא יישלחו תזכורות בשבת.</p>
        <p style="font-size:14px;color:var(--text2);margin:6px 2px 20px;display:flex;gap:6px;align-items:center">${icon("notifications", "")} תזכורת בכל יום בשעה <span class="num">${time}</span>, למשך ${days} ימים</p>
        <button class="btn sq" id="take" style="background:${k.color};box-shadow:none">לקחת על עצמי</button></div>`;
      $("[data-b]", el).onclick = back;
      $$("[data-d]", el).forEach((b) => (b.onclick = () => { days = +b.dataset.d; draw(); }));
      const ti = $("#ti", el);
      $("label.card", el).onclick = () => { try { ti.showPicker(); } catch { ti.click(); } };
      ti.onchange = () => { time = ti.value || time; draw(); };
      $("#take", el).onclick = () => {
        const start = new Date(); start.setHours(0, 0, 0, 0);
        S.kabbalot.unshift({ id: k.id + "-" + Date.now(), kid: k.id, text: k.text, icon: k.icon, color: k.color, days, time, start: start.getTime(), end: start.getTime() + days * 86400000, log: {} });
        save(); scheduleReminders();
        if (isNative()) askPermission().then(() => syncReminders(S));
        else if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {});
        history.go(-2); setTimeout(() => { refreshRoot(); toast("בהצלחה! קבלה חדשה התחילה"); }, 120);
      };
    };
    draw();
  });
}
export function openMyKabbalot() {
  push((el) => {
    const draw = () => {
      const act = S.kabbalot.filter((k) => Date.now() < k.end);
      el.innerHTML = `${topbar("הקבלות שלי")}
      ${act.length ? `<div class="pad" style="padding-top:10px;padding-bottom:110px">${act.map((k) => {
        const day = Math.min(k.days, Math.floor((Date.now() - k.start) / 86400000) + 1);
        const today = new Date().toDateString(), did = !!k.log[today];
        return `<div class="card" style="padding:14px 16px;margin-bottom:12px"><div class="row"><span class="sq-icon" style="background:${k.color};color:#fff">${icon(k.icon)}</span>
          <div style="flex:1"><b style="color:var(--navy)">${esc(k.text)}</b><div class="muted" style="font-size:13.5px">יום ${day} מתוך ${k.days} · תזכורת <span class="num">${k.time}</span></div></div>
          <button data-x="${k.id}" class="muted">${icon("close")}</button></div>
          <div style="height:6px;border-radius:3px;background:#F1E7DF;margin:12px 0;overflow:hidden;direction:ltr"><i style="display:block;height:100%;margin-left:auto;width:${(day / k.days) * 100}%;background:${k.color}"></i></div>
          <button class="btn sq" data-did="${k.id}" ${did ? "disabled" : ""} style="height:44px;font-size:15px;background:${did ? "#D9D2CC" : k.color};box-shadow:none">${did ? "עשיתי היום ✓" : "עשיתי היום"}</button></div>`;
      }).join("")}</div><div class="bottom-cta"><button class="btn" data-new>${icon("add_circle")}קבלה חדשה</button></div>`
      : `<div style="min-height:70%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 33px;text-align:center">
          <div class="halo" style="width:82px;height:82px;background:#F8DECB">${icon("auto_awesome", "")}</div>
          <h3 style="margin:0 0 8px;color:var(--navy);font-size:19px">קבלה אישית</h3><p class="muted" style="margin:0 0 24px">כל שינוי גדול מתחיל בצעד קטן אחד.</p>
          <button class="btn sq" data-new>${icon("add_circle")}קבלה חדשה</button></div>`}`;
      $(".halo .ms", el) && ($(".halo .ms", el).style.color = "var(--navy)");
    };
    draw();
    el.onclick = (e) => {
      if (e.target.closest("[data-b]")) return back();
      if (e.target.closest("[data-new]")) return openKabbalaPicker();
      const x = e.target.closest("[data-x]"); if (x) { S.kabbalot = S.kabbalot.filter((k) => k.id !== x.dataset.x); save(); scheduleReminders(); draw(); return; }
      const d = e.target.closest("[data-did]"); if (d) { const k = S.kabbalot.find((k) => k.id === d.dataset.did); k.log[new Date().toDateString()] = true; markDone("kabbala"); save(); draw(); toast("כל הכבוד!"); }
    };
  }, { onClose: refreshRoot });
}
// Installed app: real notifications through Android (arrive even when the app is closed).
// Browser version: only while the app is open (a web page can't wake itself without a push server).
let remTimer = null;
export function scheduleReminders() {
  if (isNative()) { syncReminders(S); return; }
  clearInterval(remTimer);
  remTimer = setInterval(() => {
    const now = new Date(); if (now.getDay() === 6) return;
    const hm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    for (const k of S.kabbalot) {
      if (Date.now() > k.end || k.time !== hm || k.lastRem === now.toDateString()) continue;
      k.lastRem = now.toDateString(); save();
      try { navigator.serviceWorker.ready.then((r) => r.showNotification(APP_NAME, { body: k.text, icon: "icons/icon-192.png", lang: "he", dir: "rtl" })); } catch {}
    }
  }, 30000);
}
scheduleReminders();

/* ====================== REMINDER SETTINGS ====================== */
export function openReminders() {
  const R = remSettings(S); save();
  push((el) => {
    const draw = () => {
      el.innerHTML = `${topbar("תזכורות")}
      <div class="pad" style="padding-top:8px;padding-bottom:40px">
        <div class="list"><div class="li"><span class="lbl">לשלוח לי תזכורות</span><button class="sw ${R.on ? "on" : ""}" data-all aria-label="הפעלה"><i></i></button></div></div>
        <div class="group-h" style="margin-top:20px"><span class="h-sec">תזכורות יומיות</span></div>
        <div class="list" style="${R.on ? "" : "opacity:.45;pointer-events:none"}">${DAILY.map((d) => `<div class="li">
          <span class="lbl">${d.label}</span>
          <label class="num rtime" style="direction:ltr;color:var(--navy);font-weight:600;padding:4px 10px;border-radius:9px;background:#FBEEE3;position:relative">${R[d.id].t}<input type="time" data-t="${d.id}" value="${R[d.id].t}" style="position:absolute;inset:0;opacity:0"></label>
          <button class="sw ${R[d.id].on ? "on" : ""}" data-o="${d.id}" aria-label="${d.label}"><i></i></button></div>`).join("")}</div>
        <p class="muted" style="font-size:13px;line-height:1.6;margin:12px 2px">תזכורות הקבלות נקבעות בכל קבלה בנפרד. בשבת לא נשלחות תזכורות (שבת מיום שישי ב-15:00).</p>
        ${isNative() ? `<button class="btn sq" data-test style="margin-top:8px">${icon("notifications_active")}לשלוח תזכורת לבדיקה</button>`
          : `<p class="muted" style="font-size:13px;line-height:1.6;margin:12px 2px">בגרסת הדפדפן התזכורות מגיעות רק כשהאפליקציה פתוחה. באפליקציה המותקנת הן מגיעות תמיד.</p>`}
      </div>`;
      $$("[data-t]", el).forEach((i) => (i.onchange = () => { if (i.value) { R[i.dataset.t].t = i.value; save(); scheduleReminders(); draw(); } }));
    };
    draw();
    el.onclick = async (e) => {
      if (e.target.closest("[data-b]")) return back();
      if (e.target.closest("[data-all]")) { R.on = !R.on; if (R.on && isNative()) await askPermission(); save(); scheduleReminders(); return draw(); }
      const o = e.target.closest("[data-o]"); if (o) { R[o.dataset.o].on = !R[o.dataset.o].on; save(); scheduleReminders(); return draw(); }
      if (e.target.closest("[data-test]")) {
        const ok = await testReminder();
        toast(ok ? "תזכורת תגיע בעוד 5 שניות. אפשר לצאת מהאפליקציה" : "צריך לאשר התראות לאפליקציה בהגדרות הטלפון");
        if (ok) syncReminders(S);
      }
    };
  });
}

/* ====================== MEAT / MILK TIMER ====================== */
export function openMeatSheet() {
  let h = 6;
  sheet(`<h3 style="font-weight:600">כמה זמן תמתין?</h3><div class="center" style="font-size:30px;font-weight:700;color:var(--navy);margin:14px 0 22px"><span class="num" id="hv">6</span> <span id="hl">שעות</span></div>
    <div class="row" style="gap:12px;direction:ltr"><span class="num muted">6</span><input id="rg" type="range" min="1" max="6" step="1" value="6" style="flex:1;accent-color:var(--orange);direction:rtl"><span class="num muted">1</span></div>
    <button class="btn sq" id="st" style="margin-top:24px">התחל</button>`, (sh, close) => {
    const rg = $("#rg", sh);
    rg.oninput = () => { h = +rg.value; $("#hv", sh).textContent = h; $("#hl", sh).textContent = h === 1 ? "שעה" : "שעות"; };
    $("#st", sh).onclick = () => { S.meatTimer = { start: Date.now(), end: Date.now() + h * 3600000 }; save(); scheduleReminders(); close(); refreshRoot(); toast(`נזכיר לך בעוד ${h === 1 ? "שעה" : h + " שעות"}`); };
  });
}

/* ====================== TEFILLIN GUIDE ====================== */
export function openTefillin() {
  push((el) => {
    el.innerHTML = `${topbar("סדר הנחת תפילין", { close: true })}
      <div class="pad" style="padding-bottom:40px">
        <div style="height:206px;border-radius:18px;background:#FDEBC9;display:grid;place-items:center;overflow:hidden">${ART.intro}</div>
        <h1 class="h-page center" style="margin:22px 0 10px;font-size:27px">אות על ידך</h1>
        <p class="center muted" style="font-size:15.5px;line-height:1.65;margin:0 0 18px">תפילין הן שני בתים קטנים של עור ובתוכם פרשיות מהתורה. מניחים אותן על הזרוע ועל הראש בכל בוקר של חול. זה רגע יומי של חיבור: הלב והמחשבה פונים יחד לה'. המדריך הקצר הזה ילווה ${S.gender === "woman" ? "אותך" : "אותך"} שלב אחר שלב.</p>
        <div class="card" style="padding:14px 16px 16px"><div class="center muted" style="font-size:14px;margin-bottom:10px">באיזו יד אתה כותב?</div>
          <div class="row" style="gap:10px"><button class="btn sq hand" data-h="right" style="height:46px;border-radius:23px;box-shadow:none">ימין</button>
          <button class="btn sq hand" data-h="left" style="height:46px;border-radius:23px;box-shadow:none">שמאל</button></div></div>
        <button class="btn sq" id="go" style="margin-top:18px;border-radius:14px">להתחיל</button>
        <button id="txt" class="center muted" style="display:block;width:100%;margin-top:18px;font-size:14px">אני כבר יודע איך, הצג לי רק את הנוסח</button></div>`;
    const paint = () => $$(".hand", el).forEach((b) => { const on = b.dataset.h === S.hand; b.style.background = on ? "var(--orange)" : "var(--orange-soft)"; b.style.color = on ? "#fff" : "var(--navy)"; });
    paint();
    $$(".hand", el).forEach((b) => (b.onclick = () => { S.hand = b.dataset.h; save(); paint(); }));
    $("[data-b]", el).onclick = back;
    $("#go", el).onclick = () => openStep(0);
    $("#txt", el).onclick = () => import("./screens.js").then((m) => m.openReader({ title: "תפילין", compass: true, doneId: "tefillin",
      load: async function* () { const M = await import("./screens.js"); const ref = `${siddurBase(M.nusach())}, ${NUSACH_PATHS[M.nusach()].tefillin.path.split(" > ").join(", ")}`; const t = await getText(ref); yield { ref, segments: t.segments }; } }));
  }, { anim: "enter-up" });
}
function openStep(i) {
  push((el) => {
    const draw = () => {
      const s = TEFILLIN_STEPS[i], n = TEFILLIN_STEPS.length;
      const hand = S.hand === "left" ? "הזרוע הימנית, כי אתה כותב ביד שמאל" : "הזרוע השמאלית";
      el.innerHTML = `${topbar("סדר הנחת תפילין", { close: true })}
      <div class="pad" style="padding-bottom:110px">
        <div style="height:206px;border-radius:18px;background:#FDEBC9;display:grid;place-items:center;overflow:hidden">${ART[s.art] || ART.intro}</div>
        <span style="display:inline-block;margin:16px 0 0;background:#FBE1CC;color:var(--orange-ink);font-size:14px;font-weight:600;padding:5px 14px;border-radius:14px" class="num">שלב ${i + 1}/${n}</span>
        <h2 style="font-size:24px;color:var(--navy);margin:14px 2px 10px">${esc(s.title)}</h2>
        <p style="font-size:16px;line-height:1.75;color:#2B3446;margin:0 2px 14px">${esc(s.text).replace("{hand}", hand)}</p>
        ${s.verse ? `<div class="card" style="padding:16px;font-family:var(--serif);font-size:21px;line-height:1.75;color:var(--navy);text-align:center;margin-bottom:12px">${s.verse}</div>` : ""}
        ${s.more ? `<div class="card" style="padding:0 16px"><button class="row" id="mq" style="width:100%;min-height:54px"><span style="flex:1;text-align:right;font-weight:500">${esc(s.more.q)}</span>${icon("expand_more", "chev")}</button>
          <div id="ma" class="hidden" style="font-family:var(--serif);font-size:19px;line-height:1.7;padding:0 0 14px;color:var(--navy)">${s.more.a}</div></div>` : ""}
      </div>
      <div style="position:fixed;left:0;right:0;bottom:calc(14px + var(--safe-b));display:flex;align-items:center;justify-content:space-between;padding:0 22px;direction:ltr">
        <button id="nx" style="width:64px;height:64px;border-radius:50%;background:var(--orange);color:#fff;display:grid;place-items:center;box-shadow:0 6px 14px rgba(233,154,95,.3)">${icon(i === n - 1 ? "check" : "chevron_left")}</button>
        <div class="dots" style="gap:7px">${TEFILLIN_STEPS.map((_, k) => `<i style="width:8px;height:8px;background:${k === n - 1 - i ? "var(--orange)" : "#D8D2CD"}"></i>`).join("")}</div>
        <button id="pv" style="width:44px;height:44px;display:grid;place-items:center;color:var(--navy);${i === 0 ? "visibility:hidden" : ""}">${icon("chevron_right")}</button></div>`;
      $("[data-b]", el).onclick = () => history.go(-2);
      $("#mq", el) && ($("#mq", el).onclick = () => $("#ma", el).classList.toggle("hidden"));
      $("#pv", el).onclick = () => { if (i > 0) { i--; draw(); el.scrollTop = 0; } };
      $("#nx", el).onclick = () => { if (i < n - 1) { i++; draw(); el.scrollTop = 0; } else finish(); };
    };
    const finish = () => {
      markDone("tefillin");
      sheet(`<div class="center" style="margin:6px 0 10px">${icon("check", "")}</div><h3>להפוך את זה לקבלה?</h3>
        <p>קבלה קטנה עוזרת להפוך את ההנחה להרגל יומי. נזכיר לך בכל בוקר של חול.</p>
        <button class="btn sq" id="yes" style="background:#9A6A50;box-shadow:none">לקבל על עצמי</button><button id="no" class="center muted" style="display:block;width:100%;margin-top:16px">לא עכשיו</button>`, (sh, close) => {
        $("#yes", sh).onclick = () => { close(); history.go(-2); setTimeout(() => openKabbalaDetail(KABBALOT.find((k) => k.id === "tefillin")), 150); };
        $("#no", sh).onclick = () => { close(); history.go(-2); setTimeout(() => toast("כל הכבוד!"), 150); };
      });
    };
    draw();
  }, { anim: "fade" });
}

// Our own flat illustrations for the tefillin guide (SVG, same flat style as the original).
const BOX = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <polygon points="-27,20 27,20 35,12 -19,12" fill="#3A3A40"/><rect x="-27" y="20" width="54" height="9" fill="#1C1C20"/><polygon points="27,20 35,12 35,21 27,29" fill="#2A2A30"/>
  <rect x="-19" y="-20" width="36" height="34" fill="#1E1E22"/><polygon points="-19,-20 -11,-28 25,-28 17,-20" fill="#45454C"/><polygon points="17,-20 25,-28 25,6 17,14" fill="#2C2C32"/></g>`;
const BAG = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 -30 Q-52 40 -36 58 Q0 70 36 58 Q52 40 40 -30 Q0 -44 -40 -30Z" fill="#1E3A78"/><path d="M-40 -30 Q0 -18 40 -30 Q30 -50 0 -46 Q-30 -50 -40 -30Z" fill="#284C94"/><path d="M-30 -30 q30 14 60 0" stroke="#1A2F63" stroke-width="3" fill="none"/><path d="M-36 -34 q-26 10 -18 36" stroke="#20242C" stroke-width="2.5" fill="none"/><path d="M36 -34 q26 10 18 36" stroke="#20242C" stroke-width="2.5" fill="none"/><ellipse cx="-12" cy="10" rx="8" ry="22" fill="#fff" opacity=".08"/></g>`;
const STRAP = (d, w = 7) => `<path d="${d}" stroke="#18181C" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const SKIN = "#F3C9A4", SLEEVE = "#E7A23C";
const svg = (inner) => `<svg viewBox="0 0 320 206" width="100%" height="100%" preserveAspectRatio="xMidYMid meet"><ellipse cx="160" cy="188" rx="110" ry="8" fill="#E9CFA0" opacity=".6"/>${inner}</svg>`;
const ARM = `<path d="M40 70 C110 60 190 70 250 92" stroke="${SKIN}" stroke-width="46" stroke-linecap="round" fill="none"/><path d="M10 68 L70 66" stroke="${SLEEVE}" stroke-width="56" stroke-linecap="round"/><path d="M250 92 l40 8" stroke="${SKIN}" stroke-width="40" stroke-linecap="round"/>`;
const HEAD = `<circle cx="160" cy="92" r="58" fill="${SKIN}"/><path d="M102 86 Q108 26 160 26 Q212 26 218 86 Q200 52 160 50 Q120 52 102 86Z" fill="#5A3A26"/><path d="M80 206 Q90 150 160 146 Q230 150 240 206Z" fill="${SLEEVE}"/>`;
const ART = {
  intro: svg(`${BAG(80, 110, 1.1)}${STRAP("M150 150 q-6 -26 20 -30 q30 -2 26 24 q-4 22 -28 18 q-18 -4 -14 -20", 9)}${BOX(172, 84)}${STRAP("M232 160 q30 -10 30 -40 q0 -20 -16 -24 M262 160 q-30 -10 -30 -40 q0 -20 16 -24", 8)}${BOX(246, 84)}`),
  bag: svg(`${BAG(160, 120, 1.25)}${BOX(160, 58, .9)}<path d="M110 60 q-20 -40 10 -50 M210 60 q20 -40 -10 -50" stroke="${SKIN}" stroke-width="26" stroke-linecap="round" fill="none"/>`),
  arm: svg(`${ARM}${BOX(140, 46, .8)}`),
  bless: svg(`${ARM}${BOX(140, 46, .8)}<text x="160" y="160" text-anchor="middle" font-size="22" font-family="Frank Ruhl Libre" fill="#7A5A3A">לְהָנִיחַ תְּפִלִּין</text>`),
  tighten: svg(`${ARM}${BOX(140, 46, .8)}${STRAP("M140 70 q-10 30 20 34 q30 4 40 -20")}`),
  wrap: svg(`${ARM}${BOX(120, 46, .8)}${STRAP("M120 70 L130 100")}${[0, 1, 2, 3, 4, 5, 6].map((k) => STRAP(`M${150 + k * 15} 48 q8 22 2 50`, 6)).join("")}`),
  head: svg(`${HEAD}${BOX(160, 40, .7)}`),
  straps: svg(`${HEAD}${BOX(160, 40, .7)}${STRAP("M128 100 q-6 40 -10 90 M192 100 q6 40 10 90", 6)}`),
  finger: svg(`<path d="M120 190 L140 90" stroke="${SKIN}" stroke-width="60" stroke-linecap="round"/><path d="M160 92 l20 -66" stroke="${SKIN}" stroke-width="20" stroke-linecap="round"/><path d="M140 90 l12 -70 M128 92 l-8 -60 M112 100 l-22 -40" stroke="${SKIN}" stroke-width="18" stroke-linecap="round"/>${STRAP("M160 60 l20 6 M164 44 l20 6 M168 30 l18 6", 6)}${STRAP("M120 150 q30 -30 50 -80", 6)}`),
  pray: svg(`${HEAD}${BOX(160, 40, .7)}<path d="M120 206 L150 140 M200 206 L170 140" stroke="${SKIN}" stroke-width="22" stroke-linecap="round"/>`),
  remove: svg(`${BAG(110, 120, .9)}${BOX(220, 90)}<path d="M260 40 q-30 10 -36 40" stroke="${SKIN}" stroke-width="22" stroke-linecap="round" fill="none"/>`),
  fold: svg(`${BAG(110, 120, .9)}${STRAP("M200 150 q-6 -26 20 -30 q30 -2 26 24 q-4 22 -28 18 q-18 -4 -14 -20", 9)}${BOX(222, 104, .9)}`),
};

/* ====================== BRACHOT GUIDE ====================== */
const PLACE = [[50, 14, 1.15], [16, 12, .95], [62, 50, .9], [24, 52, .95], [40, 34, .75], [74, 20, .75]]; // % positions
function pics(imgs) {
  return imgs.slice(0, 6).map((im, i) => { const [x, y, s] = PLACE[i]; return `<img src="img/fluent/${im}.png" alt="" style="right:${x}%;top:${y}%;width:${38 * s}px;height:${38 * s}px">`; }).join("");
}
export function openBrachot() {
  push((el) => {
    el.innerHTML = `${topbar("מדריך ברכות", { center: true })}
      <div class="pad" style="padding-top:8px;padding-bottom:30px">
        <label class="search">${icon("search")}<input id="s" placeholder="מה מברכים על..."></label>
        <div id="res"></div>
        <div class="bgrid">${BRACHOT.map((b) => `<button class="bcard" data-c="${b.id}"><div class="pic">${pics(b.imgs)}</div><div class="tx"><b>${b.title}</b><span>${b.sub}</span></div></button>`).join("")}</div></div>`;
    $("[data-b]", el).onclick = back;
    const s = $("#s", el), res = $("#res", el);
    s.oninput = () => {
      const q = s.value.trim();
      if (!q) { res.innerHTML = ""; return; }
      const hits = Object.entries(FOODS).filter(([f]) => f.includes(q) || q.includes(f)).slice(0, 6);
      res.innerHTML = `<div class="list" style="margin-top:12px">${hits.length ? hits.map(([f, c]) => `<button class="li" data-c="${c}"><span class="lbl">${f}</span><span style="color:var(--orange-ink);font-weight:600">${BRACHOT.find((b) => b.id === c).title}</span>${icon("chevron_left", "chev")}</button>`).join("")
        : `<div class="li muted">לא מצאנו. נסו לשאול בצ'אט</div>`}</div>`;
    };
    el.onclick = (e) => { const b = e.target.closest("[data-c]"); if (b) openBracha(BRACHOT.find((x) => x.id === b.dataset.c)); };
  });
}
function openBracha(b) {
  push((el) => {
    const foods = Object.entries(FOODS).filter(([, c]) => c === b.id).map(([f]) => f);
    el.innerHTML = `${topbar(b.title, { center: true })}
      <div class="pad" style="padding-top:6px;padding-bottom:40px">
        <div class="bcard" style="pointer-events:none"><div class="pic" style="height:150px">${pics(b.imgs).replace(/width:(\d+(\.\d+)?)px;height:(\d+(\.\d+)?)px/g, (m, w) => `width:${w * 1.5}px;height:${w * 1.5}px`)}</div></div>
        <div class="muted" style="font-weight:600;margin:20px 2px 8px">ברכה ראשונה</div>
        <div class="card" style="padding:18px;font-family:var(--serif);font-size:23px;line-height:1.7;color:var(--navy);text-align:center">${b.first}</div>
        <p style="font-size:15px;line-height:1.7;color:var(--text2);margin:14px 2px">${esc(b.note)}</p>
        <div class="muted" style="font-weight:600;margin:16px 2px 8px">ברכה אחרונה</div>
        <button class="li-card" id="after"><span class="sq-icon" style="width:34px;height:34px;background:var(--orange-soft);color:var(--orange-ink)">${icon("menu_book")}</span><span class="lbl">${esc(b.after)}</span>${icon("chevron_left", "chev")}</button>
        <div class="muted" style="font-weight:600;margin:16px 2px 8px">לדוגמה</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">${foods.map((f) => `<span style="background:#fff;border-radius:16px;padding:6px 14px;font-size:14.5px;box-shadow:var(--shadow)">${f}</span>`).join("")}</div></div>`;
    $("[data-b]", el).onclick = back;
    $("#after", el).onclick = () => import("./screens.js").then((m) => m.openSiddurPath(NUSACH_PATHS[m.nusach()][b.afterKey].path, { he: b.after }));
  });
}

/* ====================== WALLPAPER WITH A VERSE ====================== */
const PAPERS = WALL_PAPERS, SOFT = WALL_SOFT, FLOWERS = SPRIGS;
export function openWallpaper() {
  const st = { mode: 0, paper: 0, soft: 0, flower: 0, verse: 0 };
  push((el) => {
    el.innerHTML = `<div class="topbar"><button class="ib" data-b>${icon("chevron_right")}</button><div class="t center">טפט עם פסוק</div><button class="link" data-b2>סיום</button></div>
      <div style="display:flex;justify-content:center;margin-top:2px"><canvas id="cv" width="1080" height="2340" style="width:150px;height:325px;border-radius:22px;box-shadow:0 8px 24px rgba(120,80,50,.2)"></canvas></div>
      <div class="pad" style="padding-bottom:30px">
        <div class="chips" style="margin-top:18px" id="modes">${["נייר ופרח", "רקע רך", "פרחים"].map((m, i) => `<button class="chip" data-m="${i}" style="--c:var(--orange);border:0;background:#fff;color:var(--ink);font-weight:600">${m}</button>`).join("")}</div>
        <div id="opts" style="margin-top:16px"></div>
        <div style="display:flex;gap:8px;overflow-x:auto;padding:16px 0 4px;scrollbar-width:none" id="vs">${WALL_VERSES.map((v, i) => `<button data-v="${i}" style="flex:none;height:40px;padding:0 16px;border-radius:20px;background:#fff;font-family:var(--serif);font-size:16px;color:var(--ink)">${v.title}</button>`).join("")}</div>
        <button class="btn" id="save" style="margin-top:16px">שמירה לתמונות</button>
        <button class="btn outline" id="set" style="margin-top:12px">הגדרה כטפט</button></div>`;
    const cv = $("#cv", el), g = cv.getContext("2d");
    const imgs = {};
    let queued = false;
    const redraw = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; draw(); }); };
    const img = (n) => imgs[n] || (imgs[n] = Object.assign(new Image(), { src: `img/sprigs/png/${n}.png`, onload: redraw }));
    const paperImg = (k) => imgs["p_" + k] || (imgs["p_" + k] = Object.assign(new Image(), { src: `img/paper/${k}.jpg`, onload: redraw }));
    const verseText = {};
    async function loadVerse(i) {
      const v = WALL_VERSES[i];
      if (v.text || verseText[i]) return;
      try { const t = await getText(v.ref, TANAKH_VERSION); verseText[i] = t.segments.map((s) => clean(s).replace(/<[^>]+>/g, "")).join(" "); redraw(); } catch {}
    }
    function wrap(text, maxW) {
      const words = text.split(/\s+/), lines = []; let cur = "";
      for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
      if (cur) lines.push(cur); return lines;
    }
    function draw() {
      const W = 1080, H = 2340;
      g.direction = "rtl"; g.textAlign = "center";
      if (st.mode === 1) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, SOFT[st.soft][1][0]); gr.addColorStop(1, SOFT[st.soft][1][1]); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
      else { g.fillStyle = PAPERS[st.paper][1]; g.fillRect(0, 0, W, H); const pp = paperImg(PAPERS[st.paper][2]); if (pp.complete && pp.naturalWidth) g.drawImage(pp, 0, 0, W, H); }
      // clock area stays empty at the top
      g.fillStyle = "rgba(80,70,60,.55)"; g.font = "400 44px 'Noto Sans Hebrew'"; g.fillText(new Intl.DateTimeFormat("he", { weekday: "long", day: "numeric", month: "long" }).format(new Date()), W / 2, 230);
      g.font = "300 230px Roboto"; g.fillText(new Date().toTimeString().slice(0, 5), W / 2, 460);
      const fl = img(FLOWERS[st.flower]);
      if (st.mode === 2) { for (let k = 0; k < 6; k++) { const f = img(FLOWERS[(st.flower + k) % FLOWERS.length]); if (!f.complete) continue;
          const x = [40, 800, 90, 770, 10, 840][k], y = [620, 680, 1660, 1720, 1980, 2010][k], r = [-14, 12, 8, -10, 18, -16][k];
          g.save(); g.translate(x + 120, y + 120); g.rotate(r * Math.PI / 180); g.drawImage(f, -120, -120, 240, 240); g.restore(); } }
      else if (fl.complete) g.drawImage(fl, W / 2 - 140, 680, 280, 280);
      const v = WALL_VERSES[st.verse];
      g.fillStyle = "#3A3A40"; g.font = "700 70px 'Frank Ruhl Libre'"; g.fillText(v.title, W / 2, 1060);
      g.font = "400 46px 'Frank Ruhl Libre'"; g.fillStyle = "#47474E";
      const body = v.text || verseText[st.verse] || "";
      wrap(body, 820).slice(0, 14).forEach((l, i) => g.fillText(l, W / 2, 1170 + i * 74));
      g.font = "400 34px 'Noto Sans Hebrew'"; g.fillStyle = "rgba(80,70,60,.45)"; g.fillText(APP_NAME, W / 2, H - 260);
    }
    function opts() {
      const o = $("#opts", el);
      if (st.mode === 0) o.innerHTML = `<div class="row" style="gap:12px;justify-content:flex-start">${PAPERS.map((p, i) => `<button data-p="${i}" style="display:flex;flex-direction:column;align-items:center;gap:6px;font-size:13px;color:var(--grey)"><span style="width:62px;height:76px;border-radius:12px;background:${p[1]} url(img/paper/${p[2]}.jpg) center/cover;${st.paper === i ? "outline:2.5px solid var(--orange);outline-offset:2px" : ""}"></span>${p[0]}</button>`).join("")}</div>${flowerRow()}`;
      if (st.mode === 1) o.innerHTML = `<div class="row" style="gap:12px">${SOFT.map((p, i) => `<button data-s="${i}" style="display:flex;flex-direction:column;align-items:center;gap:6px;font-size:13px;color:var(--grey)"><span style="width:62px;height:76px;border-radius:12px;background:linear-gradient(${p[1][0]},${p[1][1]});${st.soft === i ? "outline:2.5px solid var(--orange);outline-offset:2px" : ""}"></span>${p[0]}</button>`).join("")}</div>`;
      if (st.mode === 2) o.innerHTML = flowerRow();
      $$("#modes .chip", el).forEach((c) => { const on = +c.dataset.m === st.mode; c.style.background = on ? "var(--orange)" : "#fff"; c.style.color = on ? "#fff" : "var(--ink)"; });
      $$("#vs button", el).forEach((c) => { const on = +c.dataset.v === st.verse; c.style.background = on ? "var(--orange)" : "#fff"; c.style.color = on ? "#fff" : "var(--ink)"; });
    }
    const flowerRow = () => `<div style="display:flex;gap:10px;overflow-x:auto;padding:14px 0 2px;scrollbar-width:none">${FLOWERS.map((f, i) => `<button data-f="${i}" style="flex:none;width:62px;height:62px;border-radius:50%;background:#fff;display:grid;place-items:center;${st.flower === i ? "outline:2.5px solid var(--orange);outline-offset:2px" : ""}"><img src="img/sprigs/png/${f}.png" style="width:50px;height:50px"></button>`).join("")}</div>`;
    el.onclick = async (e) => {
      if (e.target.closest("[data-b],[data-b2]")) return back();
      const t = e.target.closest("[data-m],[data-p],[data-s],[data-f],[data-v]");
      if (t) { const d = t.dataset; if (d.m) st.mode = +d.m; if (d.p) st.paper = +d.p; if (d.s) st.soft = +d.s; if (d.f) st.flower = +d.f; if (d.v) { st.verse = +d.v; loadVerse(st.verse); } opts(); redraw(); return; }
      if (e.target.closest("#save")) { const a = document.createElement("a"); a.download = "wallpaper.png"; a.href = cv.toDataURL("image/png"); a.click(); toast("נשמר בתמונות / בהורדות"); }
      if (e.target.closest("#set")) {
        cv.toBlob(async (b) => { const f = new File([b], "wallpaper.png", { type: "image/png" });
          try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); else toast("שמרו את התמונה ובחרו אותה כטפט מהגלריה"); } catch {} });
      }
    };
    document.fonts.ready.then(redraw); opts(); draw(); loadVerse(0);
  });
}

function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  r = Math.min(255, Math.round(r + (255 - r) * pct / 100)); g = Math.min(255, Math.round(g + (255 - g) * pct / 100)); b = Math.min(255, Math.round(b + (255 - b) * pct / 100));
  return `rgb(${r},${g},${b})`;
}
