import { $, $$, esc, icon, loadState, saveState, dateLine, hebrewParts, heNum, addDays, dayKey, dayLetter, tehillimToday, toast } from "./util.js";
import { CARDS, APP_NAME } from "./data.js";
import { getCalendar, clean } from "./sefaria.js";

/* ====================== STATE ====================== */
export const S = loadState();
export const save = () => saveState(S);

/* ====================== NAVIGATION ======================
   A stack of screens. Tabs replace the root; push() adds a screen and a history entry so the phone's back button works. */
const app = $("#app"), nav = $("#nav");
const stack = []; // {el, onClose}
let tab = "home";

export function mount(el, { cls = "", anim = "enter", tabbed = false } = {}) {
  el.classList.add("screen", ...cls.split(" ").filter(Boolean));
  if (tabbed) el.classList.add("tabbed");
  if (anim) el.classList.add(anim);
  app.appendChild(el);
  return el;
}
export function push(build, opts = {}) {
  const el = document.createElement("div");
  mount(el, { anim: opts.anim ?? "enter", cls: opts.cls || "", tabbed: false });
  stack.push({ el, onClose: opts.onClose });
  nav.classList.remove("on");
  history.pushState({ depth: stack.length }, "");
  build(el);
  return el;
}
export function back() { history.back(); }
function popTop() {
  const top = stack.pop(); if (!top) return;
  top.onClose && top.onClose();
  top.el.remove();
  if (!stack.length && S.onboarded) { nav.classList.add("on"); refreshRoot(); }
}
window.addEventListener("popstate", () => { if (stack.length) popTop(); });
export function closeAll() { while (stack.length) { const t = stack.pop(); t.el.remove(); } }

let root = null;
const TABS = {};
export function registerTab(name, render) { TABS[name] = render; }
export function setTab(name) {
  tab = name;
  for (const b of $$("#nav button")) b.classList.toggle("on", b.dataset.tab === name);
  const el = document.createElement("div");
  mount(el, { tabbed: true, anim: root ? "fade" : "" });
  if (root) root.remove();
  root = el;
  TABS[name](el);
}
function refreshRoot() { if (tab === "home" && root) { const y = root.scrollTop; TABS.home(root); root.scrollTop = y; } }
nav.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setTab(b.dataset.tab); });

/* ====================== SHEETS ====================== */
export function sheet(html, onMount) {
  const back = document.createElement("div"); back.className = "sheet-back";
  const sh = document.createElement("div"); sh.className = "sheet";
  sh.innerHTML = `<div class="grab"></div>${html}`;
  const close = () => { back.remove(); sh.remove(); };
  back.onclick = close;
  document.body.append(back, sh);
  onMount && onMount(sh, close);
  return close;
}

/* ====================== PROGRESS / STREAK ====================== */
export function markDone(id) {
  const k = dayKey();
  S.done[k] = S.done[k] || {};
  if (S.done[k][id]) return;
  S.done[k][id] = true;
  // streak: consecutive days with at least one thing done (Shabbat doesn't break it)
  const y = dayKey(addDays(new Date(), -1)), y2 = dayKey(addDays(new Date(), -2));
  if (S.streak.last === k) {}
  else if (S.streak.last === y || (new Date().getDay() === 0 && S.streak.last === y2)) { S.streak.count++; S.streak.last = k; }
  else { S.streak.count = 1; S.streak.last = k; }
  save();
  import("./widgets.js").then((m) => m.syncWidgets()); // home-screen widgets show today's progress
}
export const isDone = (id, d = new Date()) => !!(S.done[dayKey(d)] || {})[id];

/* ====================== HOME ====================== */
let calendar = null;
getCalendar().then((c) => { calendar = c; refreshRoot(); }).catch(() => {});

const CARD_BG = (c) => `url(img/cards/${c.art}.webp)`;
function homeCards() {
  return CARDS.filter((c) => !(c.men && S.gender === "woman")).map((c) => {
    let sub = "";
    if (c.sub === "yomi") sub = tehillimToday().label;
    if (c.sub === "ishi") sub = `פרק ${heNum((+S.age || 20) + 1)}`;
    const done = isDone(c.id);
    return `<div class="pcard" data-id="${c.id}" style="--c:${c.color};background-color:${c.color};background-image:${CARD_BG(c)}">
      <button class="head" data-act="toggle">
        <span class="ico">${icon(c.icon)}</span>
        <span class="tt"><b>${esc(c.title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</span>
        ${done ? `<span class="done">${icon("check")}</span>` : ""}
        ${icon("keyboard_arrow_down", "exp")}
      </button>
      <div class="more"><hr><p>${esc(c.desc)}</p><button class="btn white" data-act="open">${c.id === "modeh" ? "לומר עכשיו" : "התחל לקרוא"}</button></div>
    </div>`;
  }).join("");
}
function meatCard() {
  const t = S.meatTimer;
  if (t && Date.now() < t.end) {
    const left = t.end - Date.now(), h = Math.floor(left / 3600000), m = Math.floor((left % 3600000) / 60000);
    return `<div class="wcard"><div class="row"><span class="sq-icon">${icon("restaurant")}</span><span class="t">המתנה בין בשר לחלב</span>
      <span class="go num" style="direction:ltr">${h}:${String(m).padStart(2, "0")}</span><button class="go" data-act="meat-stop">${icon("close")}</button></div></div>`;
  }
  return `<button class="wcard" data-act="meat" style="width:100%;text-align:right"><div class="row"><span class="sq-icon">${icon("restaurant")}</span>
    <span class="t">המתנה בין בשר לחלב</span><span class="go">התחל${icon("chevron_left")}</span></div></button>`;
}
function parashaCard() {
  const p = calendar && calendar.parasha;
  const name = p ? p.displayValue.he : "";
  const desc = p && p.description ? p.description.he : "";
  return `<div class="wcard" id="parasha"><button class="row" data-act="parasha-toggle" style="width:100%">
      <span class="sq-icon">${icon("contract")}</span><span class="t">פרשת השבוע${name ? " · " + esc(name) : ""}</span>${icon("keyboard_arrow_down", "chev exp")}</button>
    <div class="body hidden"><p style="margin:0 0 12px">${esc(desc)}</p>
      <button class="btn sq" data-act="parasha-read" style="height:44px;font-size:15.5px">לקריאת הפרשה</button>
      <button class="btn outline sq" data-act="ask-parasha" style="height:44px;font-size:15.5px;margin-top:10px">${icon("auto_awesome")}הסבר / דבר תורה</button></div></div>`;
}
function kabbalaCard() {
  const active = S.kabbalot.filter((k) => Date.now() < k.end);
  if (active.length) {
    const k = active[0];
    const day = Math.min(k.days, Math.floor((Date.now() - k.start) / 86400000) + 1);
    return `<button class="kab" data-act="kabbalot"><span class="ico">${icon("front_hand")}</span>
      <span class="tt"><b>${esc(k.text)}</b><span>יום ${day} מתוך ${k.days}${active.length > 1 ? ` · ועוד ${active.length - 1}` : ""}</span></span>${icon("chevron_left")}</button>`;
  }
  return `<button class="kab" data-act="kabbala-new"><span class="ico">${icon("front_hand")}</span>
    <span class="tt"><b>אני לוקח על עצמי</b><span>להתחיל קבלה חדשה</span></span><span class="plus">${icon("add")}</span>${icon("chevron_left")}</button>`;
}
function daysRow() {
  const today = new Date();
  let html = "";
  for (let i = 0; i < 7; i++) {
    const d = addDays(today, i), h = hebrewParts(d);
    const done = Object.keys(S.done[dayKey(d)] || {}).length > 0;
    html += `<div class="day ${i === 0 ? "today" : ""} ${done ? "done" : ""}"><div class="c">${heNum(h.day, false)}</div>
      ${i > 0 ? `<div class="lock">${icon("lock")}</div>` : ""}<div class="wd">${i === 0 ? dayLetter(d) : ""}</div></div>`;
  }
  return html;
}
registerTab("home", (el) => {
  el.innerHTML = `
    <div class="home-head">
      <div><h1 class="h-page">המסע של היום</h1><div class="date-pill">${esc(dateLine())}</div></div>
      <div class="head-tools"><span class="streak">${icon("mode_heat")}${S.streak.last && (S.streak.last === dayKey() || S.streak.last === dayKey(addDays(new Date(), -1)) || S.streak.last === dayKey(addDays(new Date(), -2))) ? S.streak.count : 0}</span>
        <button class="gear" data-act="settings">${icon("settings")}</button></div>
    </div>
    <div class="days">${daysRow()}</div>
    <div class="hcards">${kabbalaCard()}${meatCard()}${parashaCard()}${homeCards()}</div>`;
  el.onclick = (e) => onHomeClick(e, el);
});

async function onHomeClick(e, el) {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act;
  const card = b.closest(".pcard");
  const M = await import("./screens.js");
  if (act === "toggle") card.classList.toggle("open");
  else if (act === "open") M.openCard(CARDS.find((c) => c.id === card.dataset.id));
  else if (act === "settings") M.openSettings();
  else if (act === "kabbala-new") M.openKabbalaPicker();
  else if (act === "kabbalot") M.openMyKabbalot();
  else if (act === "meat") M.openMeatSheet();
  else if (act === "meat-stop") { S.meatTimer = null; save(); M.scheduleReminders(); refreshRoot(); }
  else if (act === "parasha-toggle") { $("#parasha .body", el).classList.toggle("hidden"); }
  else if (act === "parasha-read" && calendar && calendar.parasha) M.openParasha(calendar.parasha);
  else if (act === "ask-parasha") M.openAsk(`תן לי דבר תורה קצר על פרשת ${calendar && calendar.parasha ? calendar.parasha.displayValue.he : "השבוע"}`);
}
export { refreshRoot };
const THEME_BAR = { shachar: "#F4D3B8", pricha: "#F7CFD8", klaf: "#E5D0B3", layla: "#111829" };
export function applyTheme() {
  const th = THEME_BAR[S.theme] ? S.theme : "shachar";
  document.documentElement.dataset.theme = th;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_BAR[th]);
  // installed app: light status-bar icons on the dark theme
  try { window.Capacitor?.Plugins?.StatusBar?.setStyle({ style: th === "layla" ? "DARK" : "LIGHT" }); } catch {}
}

/* ====================== START ====================== */
async function start() {
  const M = await import("./screens.js");
  M.registerTabs();
  if (!S.onboarded) { (await import("./onboarding.js")).startOnboarding(); return; }
  nav.classList.add("on");
  setTab("home");
  M.scheduleReminders(); // installed app: top up the next weeks of reminders each time it opens
  setTimeout(() => import("./widgets.js").then((m) => m.syncWidgets()), 3000);
}
// tapping a notification opens the matching screen
import("./notify.js").then((N) => N.onNotificationTap(async (open) => {
  if (!open || open === "home" || !S.onboarded) return;
  const M = await import("./screens.js");
  if (open === "kabbalot") return M.openMyKabbalot();
  const c = CARDS.find((x) => x.id === open); if (c) M.openCard(c);
}));
export function finishOnboarding() {
  S.onboarded = true; save();
  closeAll(); app.innerHTML = ""; root = null;
  history.replaceState({ depth: 0 }, "");
  nav.classList.add("on"); setTab("home");
}
applyTheme();
// opening screen: a short verse, then fade into the app
const SPLASH_VERSES = [["עַל כָּל פְּשָׁעִים תְּכַסֶּה אַהֲבָה", "משלי י׳:י״ב"], ["שִׁוִּיתִי ה׳ לְנֶגְדִּי תָמִיד", "תהלים ט״ז:ח׳"],
  ["זֶה הַיּוֹם עָשָׂה ה׳ נָגִילָה וְנִשְׂמְחָה בוֹ", "תהלים קי״ח:כ״ד"], ["טוֹב לְהֹדוֹת לַה׳", "תהלים צ״ב:ב׳"], ["כֹּל הַנְּשָׁמָה תְּהַלֵּל יָהּ", "תהלים ק״נ:ו׳"],
  ["ה׳ רֹעִי לֹא אֶחְסָר", "תהלים כ״ג:א׳"], ["קַוֵּה אֶל ה׳ חֲזַק וְיַאֲמֵץ לִבֶּךָ", "תהלים כ״ז:י״ד"], ["נֵר ה׳ נִשְׁמַת אָדָם", "משלי כ׳:כ״ז"]];
const splash = document.getElementById("splash"), splashAt = Date.now();
if (splash) { const [v, s] = SPLASH_VERSES[Math.floor(Math.random() * SPLASH_VERSES.length)]; document.getElementById("spv").textContent = v; document.getElementById("sps").textContent = s; }
const hideSplash = () => { if (!splash) return; setTimeout(() => { splash.classList.add("out"); setTimeout(() => splash.remove(), 500); }, Math.max(0, 1500 - (Date.now() - splashAt))); };
start().finally(hideSplash);
// keep the meat-milk timer live
setInterval(() => { if (S.meatTimer && tab === "home" && !stack.length) refreshRoot(); }, 30000);

if ("serviceWorker" in navigator && !window.Capacitor?.isNativePlatform?.()) {
  const had = !!navigator.serviceWorker.controller;
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((r) => r.update()).catch(() => {}));
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (had && !stack.length) location.reload(); });
}
