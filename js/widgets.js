// Home-screen widgets. One renderer draws both the gallery previews and the real Android widgets:
// the app draws the coming days ahead of time and hands the pictures to the phone, so the widgets
// keep changing (verse each day, encouragement through the day) even when the app is closed.
import { $, $$, esc, icon, toast, heNum, hebrewParts, dayKey, addDays } from "./util.js";
import { S, save, push, back } from "./app.js";
import { CARDS } from "./data.js";

const W = () => window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.Widgets;

/* ---------- content ---------- */
const TEHILLIM = [
  ["ה׳ רֹעִי לֹא אֶחְסָר", "תהלים כ״ג:א׳"], ["שִׁוִּיתִי ה׳ לְנֶגְדִּי תָמִיד", "תהלים ט״ז:ח׳"], ["זֶה הַיּוֹם עָשָׂה ה׳ נָגִילָה וְנִשְׂמְחָה בוֹ", "תהלים קי״ח:כ״ד"],
  ["קַוֵּה אֶל ה׳ חֲזַק וְיַאֲמֵץ לִבֶּךָ", "תהלים כ״ז:י״ד"], ["גַּם כִּי אֵלֵךְ בְּגֵיא צַלְמָוֶת לֹא אִירָא רָע כִּי אַתָּה עִמָּדִי", "תהלים כ״ג:ד׳"],
  ["עֶזְרִי מֵעִם ה׳ עֹשֵׂה שָׁמַיִם וָאָרֶץ", "תהלים קכ״א:ב׳"], ["הָרֹפֵא לִשְׁבוּרֵי לֵב וּמְחַבֵּשׁ לְעַצְּבוֹתָם", "תהלים קמ״ז:ג׳"],
  ["קָרוֹב ה׳ לְכָל קֹרְאָיו", "תהלים קמ״ה:י״ח"], ["בָּעֶרֶב יָלִין בֶּכִי וְלַבֹּקֶר רִנָּה", "תהלים ל׳:ו׳"], ["טוֹב לְהֹדוֹת לַה׳ וּלְזַמֵּר לְשִׁמְךָ עֶלְיוֹן", "תהלים צ״ב:ב׳"],
  ["כֹּל הַנְּשָׁמָה תְּהַלֵּל יָהּ", "תהלים ק״נ:ו׳"], ["עִבְדוּ אֶת ה׳ בְּשִׂמְחָה", "תהלים ק׳:ב׳"], ["הַזֹּרְעִים בְּדִמְעָה בְּרִנָּה יִקְצֹרוּ", "תהלים קכ״ו:ה׳"],
  ["ה׳ אוֹרִי וְיִשְׁעִי מִמִּי אִירָא", "תהלים כ״ז:א׳"], ["לֵב טָהוֹר בְּרָא לִי אֱלֹהִים", "תהלים נ״א:י״ב"], ["נֵר לְרַגְלִי דְבָרֶךָ וְאוֹר לִנְתִיבָתִי", "תהלים קי״ט:ק״ה"],
  ["הַשְׁלֵךְ עַל ה׳ יְהָבְךָ וְהוּא יְכַלְכְּלֶךָ", "תהלים נ״ה:כ״ג"], ["מִן הַמֵּצַר קָרָאתִי יָּהּ עָנָנִי בַמֶּרְחָב יָהּ", "תהלים קי״ח:ה׳"],
  ["טַעֲמוּ וּרְאוּ כִּי טוֹב ה׳", "תהלים ל״ד:ט׳"], ["ה׳ שֹׁמְרֶךָ ה׳ צִלְּךָ עַל יַד יְמִינֶךָ", "תהלים קכ״א:ה׳"], ["אֶשָּׂא עֵינַי אֶל הֶהָרִים מֵאַיִן יָבֹא עֶזְרִי", "תהלים קכ״א:א׳"],
  ["הוֹדוּ לַה׳ כִּי טוֹב כִּי לְעוֹלָם חַסְדּוֹ", "תהלים קל״ו:א׳"], ["יְהִי חַסְדְּךָ ה׳ עָלֵינוּ כַּאֲשֶׁר יִחַלְנוּ לָךְ", "תהלים ל״ג:כ״ב"],
  ["לִמְנוֹת יָמֵינוּ כֵּן הוֹדַע וְנָבִא לְבַב חָכְמָה", "תהלים צ׳:י״ב"],
];
const WISDOM = [
  ["אִם אֵין אֲנִי לִי, מִי לִי", "אבות א׳:י״ד"], ["אֵיזֶהוּ עָשִׁיר? הַשָּׂמֵחַ בְּחֶלְקוֹ", "אבות ד׳:א׳"], ["הֱוֵי מְקַבֵּל אֶת כָּל הָאָדָם בְּסֵבֶר פָּנִים יָפוֹת", "אבות א׳:ט״ו"],
  ["לֹא עָלֶיךָ הַמְּלָאכָה לִגְמֹר", "אבות ב׳:ט״ז"], ["כָּל הָעוֹלָם כֻּלּוֹ גֶּשֶׁר צַר מְאֹד, וְהָעִקָּר לֹא לְפַחֵד כְּלָל", "רבי נחמן מברסלב"],
  ["מִצְוָה גְּדוֹלָה לִהְיוֹת בְּשִׂמְחָה תָּמִיד", "רבי נחמן מברסלב"], ["אִם אַתָּה מַאֲמִין שֶׁיְּכוֹלִים לְקַלְקֵל, תַּאֲמִין שֶׁיְּכוֹלִים לְתַקֵּן", "רבי נחמן מברסלב"],
  ["גַּם זוֹ לְטוֹבָה", "נחום איש גם זו"], ["כָּל מַה דְּעָבֵיד רַחֲמָנָא לְטַב עָבֵיד", "ברכות ס׳ ע״ב"], ["הֱוֵי דָן אֶת כָּל הָאָדָם לְכַף זְכוּת", "אבות א׳:ו׳"],
  ["אַל תִּסְתַּכֵּל בַּקַּנְקַן, אֶלָּא בְּמַה שֶּׁיֵּשׁ בּוֹ", "אבות ד׳:כ׳"], ["לְפוּם צַעֲרָא אַגְרָא", "אבות ה׳:כ״ג"], ["אֱמֹר מְעַט וַעֲשֵׂה הַרְבֵּה", "אבות א׳:ט״ו"],
  ["אֵיזֶהוּ חָכָם? הַלּוֹמֵד מִכָּל אָדָם", "אבות ד׳:א׳"], ["שֶׁבַע יִפּוֹל צַדִּיק וָקָם", "משלי כ״ד:ט״ז"], ["מַיִם רַבִּים לֹא יוּכְלוּ לְכַבּוֹת אֶת הָאַהֲבָה", "שיר השירים ח׳:ז׳"],
  ["עַל כָּל פְּשָׁעִים תְּכַסֶּה אַהֲבָה", "משלי י׳:י״ב"], ["וְאָהַבְתָּ לְרֵעֲךָ כָּמוֹךָ", "ויקרא י״ט:י״ח"], ["דַּע מֵאַיִן בָּאתָ וּלְאָן אַתָּה הוֹלֵךְ", "אבות ג׳:א׳"],
];
const CHIZUK = [
  "גם יום קשה נגמר, ומחר מתחיל מחדש.", "תפילה אחת קטנה יכולה לשנות את כל היום.", "כל צעד קטן הוא חלק מהדרך.", "מה שנועד לך, ימצא אותך.",
  "הלב תמיד יודע לחזור הביתה.", "יש כוח גדול בעקביות שקטה.", "רגע של הודיה משנה את כל המבט.", "אפשר להתחיל מחדש בכל רגע.",
  "השמחה פותחת את כל השערים.", "מספיק לעשות היום את מה שאפשר היום.", "האור תמיד חזק מהחושך.", "הודיה על מה שיש פותחת את הלב למה שיבוא.",
  "כל נפילה היא הכנה לקימה.", "שקט פנימי מתחיל בנשימה אחת.", "הקשר שלך לא נמדד בכמות, אלא בלב.", "יש מי ששומע כל מילה.",
  "לא צריך להיות מושלם, רק להמשיך.", "מה שהלך, פינה מקום למשהו טוב.",
];
const dayNum = (d) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
function verseFor(d) {
  const pool = S.widgetContent === "tehillim" ? TEHILLIM : S.widgetContent === "wisdom" ? WISDOM : (dayNum(d) % 2 ? WISDOM : TEHILLIM);
  return pool[(dayNum(d) * 7) % pool.length];
}
const chizukFor = (d, slot) => CHIZUK[(dayNum(d) * 6 + slot) % CHIZUK.length];
const heDate = (d) => { const h = hebrewParts(d); return `${heNum(h.day)} ב${h.month}`; };
const JOURNEY_IDS = ["modeh", "shacharit", "tehillim_yomi", "tehillim_ishi", "maariv"];

/* ---------- widget kinds & looks ---------- */
export const WIDGETS = [
  { id: "verse", title: "פסוק היום", desc: "פסוק מתחלף מתהילים ומחכמת ישראל", wide: true, photo: "dusk_city" },
  { id: "chizuk", title: "חיזוק", desc: "משפט חיזוק מתחלף לאורך היום", wide: true, photo: "lake_dawn" },
  { id: "streak", title: "רצף", desc: "הרצף השבועי שלך במבט אחד", wide: false, photo: "sea_sunset" },
  { id: "parasha", title: "פרשת השבוע", desc: "פרשת השבוע, מתחדשת מדי שבוע.", wide: false },
  { id: "journey", title: "המסע היומי", desc: "התפילות של היום וההתקדמות שלך", wide: true },
];
// swatches (same order as the original): sky, sage, cream, pink, night (default: photo / dark), peach
export const LOOKS = [["sky", "#DCE7F4"], ["sage", "#DCE8DA"], ["cream", "#F3EBDC"], ["pink", "#F7DDE4"], ["night", "#1B2540"], ["peach", "#FBE2CB"]];
const lookOf = (id) => (S.widgetLooks && S.widgetLooks[id]) || "night";

/* ---------- drawing ---------- */
const imgCache = {};
const loadImg = (src) => imgCache[src] || (imgCache[src] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }));
let fontsReady = null;
const fonts = () => fontsReady || (fontsReady = Promise.all(["700 20px 'Frank Ruhl Libre'", "500 20px 'Frank Ruhl Libre'", "500 14px 'Noto Sans Hebrew'", "700 14px 'Noto Sans Hebrew'", "700 20px Roboto"].map((f) => document.fonts.load(f).catch(() => {}))));

function wrapLines(g, text, maxW) {
  const words = text.split(" "), lines = []; let cur = "";
  for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function rounded(g, w, h, r) { g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.closePath(); }
function cover(g, img, w, h) { const s = Math.max(w / img.width, h / img.height); g.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s); }
function stars(g, w, h, seed = 3) { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${.15 + r() * .5})`; g.beginPath(); g.arc(r() * w, r() * h, r() * 1.2 + .3, 0, 7); g.fill(); } }
function scrollIcon(g, cx, cy, col) {
  g.save(); g.translate(cx, cy); g.fillStyle = col; rounded2(g, -10, -11, 20, 22, 3); g.fill();
  g.fillStyle = "rgba(0,0,0,.25)"; for (let i = 0; i < 3; i++) g.fillRect(-6, -5 + i * 5, 12, 1.6);
  g.fillStyle = col; g.beginPath(); g.arc(-10, -11, 3, 0, 7); g.arc(10, 11, 3, 0, 7); g.fill(); g.restore();
}
function rounded2(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// returns a canvas; size in css px (scale 3 for crisp phone widgets)
export async function drawWidget(id, look, d = new Date(), slot = Math.floor(new Date().getHours() / 4), scale = 3) {
  await fonts();
  const def = WIDGETS.find((w) => w.id === id), w = def.wide ? 320 : 168, h = 168;
  const c = document.createElement("canvas"); c.width = w * scale; c.height = h * scale;
  const g = c.getContext("2d"); g.scale(scale, scale); g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle";
  rounded(g, w, h, 22); g.clip();
  const dark = look === "night";
  const ink = dark ? "#FFFFFF" : "#24344F", sub = dark ? "rgba(255,255,255,.72)" : "rgba(36,52,79,.6)";
  const accent = dark ? "#E9B45A" : "#C9824A";
  // background
  if (dark && def.photo) { cover(g, await loadImg(`img/widgets/${def.photo}.webp`), w, h); g.fillStyle = "rgba(10,12,25,.18)"; g.fillRect(0, 0, w, h); }
  else if (dark) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#202C4C"); gr.addColorStop(1, "#121A2F"); g.fillStyle = gr; g.fillRect(0, 0, w, h); if (id === "journey") stars(g, w, h); }
  else { const col = LOOKS.find((l) => l[0] === look)[1]; const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, col); gr.addColorStop(1, "#FFFFFF"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = col; g.globalAlpha = .55; g.beginPath(); g.arc(w * .9, h * .1, h * .5, 0, 7); g.fill(); g.globalAlpha = 1; }
  if (dark) { g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 6; }
  if (id === "verse") {
    const [v, src] = verseFor(d);
    g.fillStyle = ink; g.font = "700 19px 'Frank Ruhl Libre'"; const lines = wrapLines(g, v, w - 44).slice(0, 3);
    const y0 = h / 2 - (lines.length - 1) * 13 - 6; lines.forEach((l, i) => g.fillText(l, w / 2, y0 + i * 26));
    g.font = "500 10.5px 'Noto Sans Hebrew'"; g.fillStyle = sub; g.fillText(src, w / 2, y0 + lines.length * 26 - 4);
  }
  if (id === "chizuk") {
    g.fillStyle = ink; g.font = "500 16.5px 'Noto Sans Hebrew'"; const lines = wrapLines(g, chizukFor(d, slot), w - 48).slice(0, 3);
    const y0 = h / 2 - (lines.length - 1) * 12; lines.forEach((l, i) => g.fillText(l, w / 2, y0 + i * 24));
  }
  if (id === "streak") {
    const k = dayKey(d), y1 = dayKey(addDays(d, -1)), y2 = dayKey(addDays(d, -2));
    const alive = S.streak && (S.streak.last === k || S.streak.last === y1 || (d.getDay() === 0 && S.streak.last === y2));
    const n = alive ? S.streak.count : 0;
    g.fillStyle = ink; g.font = "700 44px Roboto"; g.fillText(String(n), w / 2, h / 2 - 14);
    g.font = "500 11.5px 'Noto Sans Hebrew'"; g.fillStyle = sub; g.fillText(n === 1 ? "יום" : "ימים", w / 2, h / 2 + 16);
    g.shadowBlur = 0; const sun = addDays(d, -d.getDay());
    for (let i = 0; i < 7; i++) { const day = addDays(sun, i), did = Object.keys(S.done[dayKey(day)] || {}).length > 0; const x = w / 2 + (3 - i) * 13;
      g.fillStyle = did ? (dark ? "#FFE3A8" : accent) : (dark ? "rgba(255,255,255,.35)" : "rgba(36,52,79,.18)"); g.beginPath(); g.arc(x, h / 2 + 40, i === d.getDay() ? 4 : 3.2, 0, 7); g.fill(); }
  }
  if (id === "parasha") {
    const p = S.parashaCache; const sat = addDays(d, 6 - d.getDay());
    scrollIcon(g, w / 2, 40, accent);
    g.fillStyle = sub; g.font = "500 11.5px 'Noto Sans Hebrew'"; g.fillText("פרשת השבוע", w / 2, 70);
    g.fillStyle = accent; g.font = "700 24px 'Noto Sans Hebrew'"; g.fillText(p && p.name ? p.name : "—", w / 2, 98);
    g.fillStyle = sub; g.font = "500 10.5px 'Noto Sans Hebrew'"; g.fillText(heDate(sat), w / 2, 126);
  }
  if (id === "journey") {
    g.fillStyle = sub; g.font = "500 11.5px 'Noto Sans Hebrew'"; g.fillText(heDate(d), w / 2, 46);
    const ids = JOURNEY_IDS.filter((x) => CARDS.find((c) => c.id === x)); let done = 0;
    ids.forEach((x, i) => { const col = CARDS.find((c) => c.id === x).color, did = !!(S.done[dayKey(d)] || {})[x]; if (did) done++;
      const cx = w / 2 + (ids.length / 2 - .5 - i) * 30;
      g.shadowBlur = 0; g.fillStyle = dark ? "rgba(255,255,255,.12)" : "rgba(36,52,79,.08)"; g.beginPath(); g.arc(cx, h / 2 + 2, 12, 0, 7); g.fill();
      g.fillStyle = col; g.globalAlpha = did ? 1 : .55; g.beginPath(); g.arc(cx, h / 2 + 2, did ? 8.5 : 5.5, 0, 7); g.fill(); g.globalAlpha = 1; });
    g.fillStyle = sub; g.font = "500 11px Roboto"; g.direction = "ltr"; g.fillText(`${done}/${ids.length}`, w / 2, h / 2 + 34);
  }
  return c;
}

/* ---------- gallery (Settings > גלריית הווידג'טים) ---------- */
export function openWidgetGallery() {
  push((el) => {
    el.innerHTML = `<div class="topbar blur"><button class="ib" data-b>${icon("chevron_right")}</button><div class="t">ווידג'טים</div></div>
      <div class="pad" style="padding-bottom:40px">
        <p class="muted" style="font-size:13.5px;line-height:1.6;margin:0 4px 14px">פסוק, חיזוק או הרצף שלך, על מסך הבית ברקע שבחרתם. מוסיפים ווידג'ט ובוחרים לו מראה.</p>
        ${WIDGETS.map((wd) => `<div class="wgcard" data-w="${wd.id}"><div class="wgprev ${wd.wide ? "wide" : ""}"><img alt=""></div>
          <b>${wd.title}</b><span class="muted">${wd.desc}</span>
          <div class="wglooks">${LOOKS.map(([k, col]) => `<button data-look="${k}" style="background:${col}" class="${lookOf(wd.id) === k ? "on" : ""}" aria-label="${k}"></button>`).join("")}</div>
          <button class="btn sq" data-add>${icon("add")}הוסף למסך הבית</button></div>`).join("")}
      </div>`;
    const paint = async (card) => { const id = card.dataset.w; const c = await drawWidget(id, lookOf(id), new Date(), Math.floor(new Date().getHours() / 4), 2); $("img", card).src = c.toDataURL("image/png"); };
    $$(".wgcard", el).forEach(paint);
    refreshParasha().then(() => paint($('[data-w="parasha"]', el)));
    el.onclick = async (e) => {
      if (e.target.closest("[data-b]")) return back();
      const card = e.target.closest(".wgcard"); if (!card) return;
      const id = card.dataset.w;
      const lk = e.target.closest("[data-look]");
      if (lk) { S.widgetLooks = { ...(S.widgetLooks || {}), [id]: lk.dataset.look }; save(); $$("[data-look]", card).forEach((b) => b.classList.toggle("on", b === lk)); paint(card); syncWidgets(true); return; }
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
  const png = async (d, slot) => (await drawWidget(id, look, d, slot, 3)).toDataURL("image/png").split(",")[1];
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
