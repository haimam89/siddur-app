// Draws the home-screen widgets. Shared by the app's widget gallery, the Android widgets and the iPhone setup page.
// Backgrounds and flowers are the same ones as the wallpaper screen (טפט עם פסוק).
import { heNum, hebrewParts, dayKey, addDays } from "./util.js";
import { CARDS, WALL_PAPERS, WALL_SOFT, SPRIGS } from "./data.js";

/* ---------- content ---------- */
export const TEHILLIM = [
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
export const WISDOM = [
  ["אִם אֵין אֲנִי לִי, מִי לִי", "אבות א׳:י״ד"], ["אֵיזֶהוּ עָשִׁיר? הַשָּׂמֵחַ בְּחֶלְקוֹ", "אבות ד׳:א׳"], ["הֱוֵי מְקַבֵּל אֶת כָּל הָאָדָם בְּסֵבֶר פָּנִים יָפוֹת", "אבות א׳:ט״ו"],
  ["לֹא עָלֶיךָ הַמְּלָאכָה לִגְמֹר", "אבות ב׳:ט״ז"], ["כָּל הָעוֹלָם כֻּלּוֹ גֶּשֶׁר צַר מְאֹד, וְהָעִקָּר לֹא לְפַחֵד כְּלָל", "רבי נחמן מברסלב"],
  ["מִצְוָה גְּדוֹלָה לִהְיוֹת בְּשִׂמְחָה תָּמִיד", "רבי נחמן מברסלב"], ["אִם אַתָּה מַאֲמִין שֶׁיְּכוֹלִים לְקַלְקֵל, תַּאֲמִין שֶׁיְּכוֹלִים לְתַקֵּן", "רבי נחמן מברסלב"],
  ["גַּם זוֹ לְטוֹבָה", "נחום איש גם זו"], ["כָּל מַה דְּעָבֵיד רַחֲמָנָא לְטַב עָבֵיד", "ברכות ס׳ ע״ב"], ["הֱוֵי דָן אֶת כָּל הָאָדָם לְכַף זְכוּת", "אבות א׳:ו׳"],
  ["אַל תִּסְתַּכֵּל בַּקַּנְקַן, אֶלָּא בְּמַה שֶּׁיֵּשׁ בּוֹ", "אבות ד׳:כ׳"], ["לְפוּם צַעֲרָא אַגְרָא", "אבות ה׳:כ״ג"], ["אֱמֹר מְעַט וַעֲשֵׂה הַרְבֵּה", "אבות א׳:ט״ו"],
  ["אֵיזֶהוּ חָכָם? הַלּוֹמֵד מִכָּל אָדָם", "אבות ד׳:א׳"], ["שֶׁבַע יִפּוֹל צַדִּיק וָקָם", "משלי כ״ד:ט״ז"], ["מַיִם רַבִּים לֹא יוּכְלוּ לְכַבּוֹת אֶת הָאַהֲבָה", "שיר השירים ח׳:ז׳"],
  ["עַל כָּל פְּשָׁעִים תְּכַסֶּה אַהֲבָה", "משלי י׳:י״ב"], ["וְאָהַבְתָּ לְרֵעֲךָ כָּמוֹךָ", "ויקרא י״ט:י״ח"], ["דַּע מֵאַיִן בָּאתָ וּלְאָן אַתָּה הוֹלֵךְ", "אבות ג׳:א׳"],
];
export const CHIZUK = [
  "גם יום קשה נגמר, ומחר מתחיל מחדש.", "תפילה אחת קטנה יכולה לשנות את כל היום.", "כל צעד קטן הוא חלק מהדרך.", "מה שנועד לך, ימצא אותך.",
  "הלב תמיד יודע לחזור הביתה.", "יש כוח גדול בעקביות שקטה.", "רגע של הודיה משנה את כל המבט.", "אפשר להתחיל מחדש בכל רגע.",
  "השמחה פותחת את כל השערים.", "מספיק לעשות היום את מה שאפשר היום.", "האור תמיד חזק מהחושך.", "הודיה על מה שיש פותחת את הלב למה שיבוא.",
  "כל נפילה היא הכנה לקימה.", "שקט פנימי מתחיל בנשימה אחת.", "הקשר שלך לא נמדד בכמות, אלא בלב.", "יש מי ששומע כל מילה.",
  "לא צריך להיות מושלם, רק להמשיך.", "מה שהלך, פינה מקום למשהו טוב.",
];
const dayNum = (d) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
export function verseFor(d, content = "both") {
  const pool = content === "tehillim" ? TEHILLIM : content === "wisdom" ? WISDOM : (dayNum(d) % 2 ? WISDOM : TEHILLIM);
  return pool[(dayNum(d) * 7) % pool.length];
}
export const chizukFor = (d, slot) => CHIZUK[(dayNum(d) * 6 + slot) % CHIZUK.length];

/* ---------- the library: everything a text widget can show, plus your own sentences ---------- */
export const LIB_CATS = [["all", "הכל"], ["mine", "שלי"], ["tehillim", "תהילים"], ["wisdom", "חכמה"], ["chizuk", "חיזוק"]];
export function libraryItems(custom = []) {
  return [
    ...custom.map((x) => ({ t: x.t, s: x.s || "", cat: "mine" })),
    ...TEHILLIM.map(([t, s]) => ({ t, s, cat: "tehillim" })),
    ...WISDOM.map(([t, s]) => ({ t, s, cat: "wisdom" })),
    ...CHIZUK.map((t) => ({ t, s: "", cat: "chizuk" })),
  ];
}
// what a text widget shows: your chosen sentences (one = always that one, several = a different one each day),
// otherwise the automatic daily choice
export function textFor(id, d, slot, st) {
  const today = (st.widgetToday || {})[id];
  if (today && today.date === dayKey(d)) return [today.t, today.s || ""]; // chosen for this day only
  const mine = (st.widgetTexts || {})[id] || [];
  if (mine.length) { const it = mine[(dayNum(d) + (id === "chizuk" ? slot : 0)) % mine.length]; return [it.t, it.s || ""]; }
  return id === "chizuk" ? [chizukFor(d, slot), ""] : verseFor(d, st.widgetContent);
}
const heDate = (d) => { const h = hebrewParts(d); return `${heNum(h.day)} ב${h.month}`; };
const JOURNEY_IDS = ["modeh", "shacharit", "tehillim_yomi", "tehillim_ishi", "maariv"];

/* ---------- widget kinds ---------- */
export const WIDGETS = [
  { id: "verse", title: "פסוק היום", desc: "פסוק מתחלף מתהילים ומחכמת ישראל", wide: true, photo: "dusk_city" },
  { id: "chizuk", title: "חיזוק", desc: "משפט חיזוק מתחלף לאורך היום", wide: true, photo: "lake_dawn" },
  { id: "streak", title: "רצף", desc: "הרצף השבועי שלך במבט אחד", wide: false, photo: "sea_sunset" },
  { id: "parasha", title: "פרשת השבוע", desc: "פרשת השבוע, מתחדשת מדי שבוע.", wide: false },
  { id: "journey", title: "המסע היומי", desc: "התפילות של היום וההתקדמות שלך", wide: true },
];

/* ---------- looks: the wallpaper's "נייר ופרח" (paper color + one flower above the text) ---------- */
export const WBG = WALL_PAPERS.map(([he, c, k]) => ({ k, he, paper: c }));
export const WFLOWERS = SPRIGS.map((k, i) => ({ k, he: ["אדמונית", "שדה", "ורד", "אזוביון", "גיפסנית", "זית"][i] }));
export const DEFAULT_LOOK = { bg: "cream", fl: "sprig_peony" };
export function normLook(l) {
  if (!l || typeof l !== "object") return { ...DEFAULT_LOOK };
  return { bg: WBG.some((b) => b.k === l.bg) ? l.bg : DEFAULT_LOOK.bg, fl: SPRIGS.includes(l.fl) ? l.fl : DEFAULT_LOOK.fl };
}
// the flower: centered at the top (size and top edge in widget points)
export const flowerBox = (wide) => ({ size: wide ? 60 : 52, top: 8 });

/* ---------- picture helpers ---------- */
const imgCache = {};
export const loadImg = (src) => imgCache[src] || (imgCache[src] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }));
let fontsReady = null;
const fonts = () => fontsReady || (fontsReady = Promise.all(["700 20px 'Frank Ruhl Libre'", "500 20px 'Frank Ruhl Libre'", "500 14px 'Noto Sans Hebrew'", "700 14px 'Noto Sans Hebrew'", "700 20px Roboto"].map((f) => document.fonts.load(f).catch(() => {}))));
// the crumpled paper picture (same as the wallpaper)
export const paperImg = (k) => loadImg(`${BASE}img/paper/${k}.jpg`);
export const sprigImg = (n) => loadImg(`${BASE}img/sprigs/png/${n}.png`);
let BASE = "";
export const setBase = (b) => (BASE = b); // the iPhone page lives one folder down

function wrapLines(g, text, maxW) {
  const words = text.split(" "), lines = []; let cur = "";
  for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function rounded(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function cover(g, img, w, h) { const iw = img.width, ih = img.height, s = Math.max(w / iw, h / ih); g.drawImage(img, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s); }

/* ---------- the widget ----------
   st: { streak, done, parashaCache, widgetContent } (the app's saved state, or sample data on the iPhone page) */
export async function drawWidget(id, look, st, d = new Date(), slot = Math.floor(new Date().getHours() / 4), scale = 3) {
  await fonts();
  look = normLook(look);
  const def = WIDGETS.find((w) => w.id === id), w = def.wide ? 320 : 168, h = 168;
  const c = document.createElement("canvas"); c.width = w * scale; c.height = h * scale;
  const g = c.getContext("2d"); g.scale(scale, scale); g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle";
  rounded(g, 0, 0, w, h, 22); g.clip();
  const ink = "#3A3A40", sub = "rgba(58,58,64,.58)", accent = "#B97A45";
  cover(g, await paperImg(look.bg), w, h);
  const fb = flowerBox(def.wide);
  g.drawImage(await sprigImg(look.fl), (w - fb.size) / 2, fb.top, fb.size, fb.size);
  const top = fb.top + fb.size, mid = (top + h - 8) / 2; // content sits under the flower
  const textW = w - (def.wide ? 56 : 28);
  if (id === "verse") {
    const [v, src] = textFor("verse", d, slot, st);
    g.fillStyle = ink; g.font = `700 ${def.wide ? 17 : 14.5}px 'Frank Ruhl Libre'`; const lines = wrapLines(g, v, textW).slice(0, 3);
    const lh = def.wide ? 22 : 19, y0 = mid - (lines.length * lh) / 2 + 2;
    lines.forEach((l, i) => g.fillText(l, w / 2, y0 + i * lh));
    g.font = "500 10.5px 'Noto Sans Hebrew'"; g.fillStyle = sub; g.fillText(src, w / 2, y0 + lines.length * lh - 3);
  }
  if (id === "chizuk") {
    g.fillStyle = ink; g.font = `500 ${def.wide ? 15.5 : 13}px 'Noto Sans Hebrew'`; const [ct, cs] = textFor("chizuk", d, slot, st), lines = wrapLines(g, ct, textW).slice(0, 3);
    const lh = def.wide ? 22 : 18, y0 = mid - ((lines.length - 1) * lh) / 2 - (cs ? 7 : 0);
    lines.forEach((l, i) => g.fillText(l, w / 2, y0 + i * lh));
    if (cs) { g.font = "500 10.5px 'Noto Sans Hebrew'"; g.fillStyle = sub; g.fillText(cs, w / 2, y0 + lines.length * lh); }
  }
  if (id === "streak") {
    const k = dayKey(d), y1 = dayKey(addDays(d, -1)), y2 = dayKey(addDays(d, -2)), sk = st.streak || {};
    const alive = sk.last === k || sk.last === y1 || (d.getDay() === 0 && sk.last === y2);
    const n = alive ? sk.count || 0 : 0;
    g.fillStyle = ink; g.font = "700 34px Roboto"; g.fillText(String(n), w / 2, mid - 12);
    g.font = "500 11.5px 'Noto Sans Hebrew'"; g.fillStyle = sub; g.fillText(n === 1 ? "יום" : "ימים", w / 2, mid + 12);
    const sun = addDays(d, -d.getDay());
    for (let i = 0; i < 7; i++) {
      const day = addDays(sun, i), did = Object.keys((st.done || {})[dayKey(day)] || {}).length > 0, x = w / 2 + (3 - i) * 13;
      g.fillStyle = did ? accent : "rgba(58,58,64,.18)";
      g.beginPath(); g.arc(x, mid + 32, i === d.getDay() ? 4 : 3.2, 0, 7); g.fill();
    }
  }
  if (id === "parasha") {
    const p = st.parashaCache, sat = addDays(d, 6 - d.getDay());
    g.fillStyle = sub; g.font = "500 11px 'Noto Sans Hebrew'"; g.fillText("פרשת השבוע", w / 2, mid - 24);
    g.fillStyle = accent; g.font = "700 24px 'Frank Ruhl Libre'"; g.fillText(p && p.name ? p.name : "—", w / 2, mid + 2);
    g.fillStyle = sub; g.font = "500 10.5px 'Noto Sans Hebrew'"; g.fillText(heDate(sat), w / 2, mid + 28);
  }
  if (id === "journey") {
    g.fillStyle = sub; g.font = "500 11.5px 'Noto Sans Hebrew'"; g.fillText(heDate(d), w / 2, mid - 26);
    const ids = JOURNEY_IDS.filter((x) => CARDS.find((c) => c.id === x)); let done = 0;
    ids.forEach((x, i) => {
      const col = CARDS.find((c) => c.id === x).color, did = !!((st.done || {})[dayKey(d)] || {})[x]; if (did) done++;
      const cx = w / 2 + (ids.length / 2 - 0.5 - i) * 30;
      g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.arc(cx, mid, 12, 0, 7); g.fill();
      g.fillStyle = col; g.globalAlpha = did ? 1 : 0.55; g.beginPath(); g.arc(cx, mid, did ? 8.5 : 5.5, 0, 7); g.fill(); g.globalAlpha = 1;
    });
    g.fillStyle = sub; g.font = "500 11px Roboto"; g.direction = "ltr"; g.fillText(`${done}/${ids.length}`, w / 2, mid + 28);
  }
  return c;
}

/* ---------- picker rows (gallery and iPhone page), same as the wallpaper's "נייר ופרח" ---------- */
export function pickerRows(look) {
  look = normLook(look);
  return `<div class="wgrow">${WBG.map((b) => `<button data-bg="${b.k}" class="paper ${look.bg === b.k ? "on" : ""}"><span style="background:${b.paper} url(${BASE}img/paper/${b.k}.jpg) center/cover"></span>${b.he}</button>`).join("")}</div>
    <div class="wgrow fl">${WFLOWERS.map((f) => `<button data-fl="${f.k}" class="${look.fl === f.k ? "on" : ""}" aria-label="${f.he}"><img src="${BASE}img/sprigs/png/${f.k}.png" alt=""></button>`).join("")}</div>`;
}
