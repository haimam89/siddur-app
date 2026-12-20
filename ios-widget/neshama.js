// הנשמה שלי · ווידג'ט לאייפון (לאפליקציית Scriptable) · רקע "נייר ופרח" כמו בטפט
// מה הווידג'ט מציג נקבע בשדה Parameter (לחיצה ארוכה על הווידג'ט ← עריכת ווידג'ט). אפשר לכתוב כמה מילים:
//   סוג:   פסוק / חיזוק / פרשה                          (ברירת מחדל: פסוק)
//   נייר:  שמנת / ורדרד / מרווה / לבנדר                   (ברירת מחדל: שמנת)
//   פרח:   אדמונית / שדה / ורד / אזוביון / גיפסנית / זית   (ברירת מחדל: אדמונית)
//   תוכן הפסוק: תהילים / חכמה / שניהם                    (ברירת מחדל: שניהם)
// דוגמאות: "פסוק"   "חיזוק ורדרד ורד"   "פרשה מרווה זית"
const SITE = "https://haimam89.github.io/siddur-app/";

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

/* ---------- settings from the widget parameter ---------- */
const RAW = String(args.widgetParameter || "");
const SEGS = RAW.split("|"), SETTINGS = SEGS[0], CHOSEN_PART = SEGS[1] || "", TODAY_PART = SEGS[2] || "";
const P = SETTINGS.toLowerCase().split(/[\s,]+/).filter(Boolean);
// your chosen sentences (from the library on the setup page): "text ~ source ; text ~ source"
// a sentence picked for one day only: "2026-12-20 = text ~ source"
const localKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
let TODAY = null;
{ const m = TODAY_PART.match(/^\s*(\d{4}-\d{2}-\d{2})\s*=\s*(.+)$/);
  if (m && m[1] === localKey(new Date())) { const [t, s = ""] = m[2].split("~").map((y) => y.trim()); TODAY = [t, s]; } }
const CHOSEN = CHOSEN_PART.split(";").map((x) => x.trim()).filter(Boolean).map((x) => { const [t, s = ""] = x.split("~").map((y) => y.trim()); return [t, s]; });
const has = (...w) => w.some((x) => P.includes(x));
const TYPE = has("חיזוק", "chizuk") ? "chizuk" : has("פרשה", "פרשת", "parasha") ? "parasha" : "verse";
const PAPERS = { cream: ["שמנת"], rose: ["ורדרד", "ורוד"], sage: ["מרווה"], lavender: ["לבנדר", "סגול"] };
let PAPER = "cream";
for (const [k, names] of Object.entries(PAPERS)) if (has(k, ...names)) PAPER = k;
const FLOWERS = { sprig_peony: "אדמונית", sprig_wild: "שדה", sprig_rose: "ורד", sprig_lavender: "אזוביון", sprig_breath: "גיפסנית", sprig_olive: "זית" };
let FLOWER = "sprig_peony";
for (const [k, he] of Object.entries(FLOWERS)) if (has(he)) FLOWER = k;
const CONTENT = has("תהילים", "tehillim") ? "tehillim" : has("חכמה", "wisdom") ? "wisdom" : "both";

/* ---------- same daily choice as the app ---------- */
const now = new Date();
const dayNum = (d) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
function verseFor(d) {
  const pool = CONTENT === "tehillim" ? TEHILLIM : CONTENT === "wisdom" ? WISDOM : (dayNum(d) % 2 ? WISDOM : TEHILLIM);
  return pool[(dayNum(d) * 7) % pool.length];
}
const chizukFor = (d, slot) => CHIZUK[(dayNum(d) * 6 + slot) % CHIZUK.length];
function heNum(n) {
  const ones = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"], tens = ["", "י", "כ", "ל"];
  const s = n === 15 ? "טו" : n === 16 ? "טז" : tens[Math.floor(n / 10)] + ones[n % 10];
  return s.length > 1 ? s.slice(0, -1) + "״" + s.slice(-1) : s + "׳";
}
function heDate(d) {
  try {
    const parts = new Intl.DateTimeFormat("he-u-ca-hebrew", { day: "numeric", month: "long" }).formatToParts(d);
    return `${heNum(+parts.find((p) => p.type === "day").value)} ב${parts.find((p) => p.type === "month").value}`;
  } catch (e) { return ""; }
}

/* ---------- saved copies, so it still works offline ---------- */
const fm = FileManager.local();
const dir = fm.joinPath(fm.cacheDirectory(), "neshama");
if (!fm.fileExists(dir)) fm.createDirectory(dir);
async function picture(path) {
  const p = fm.joinPath(dir, path.replace(/\//g, "_"));
  if (fm.fileExists(p)) return fm.readImage(p);
  try { const img = await new Request(SITE + path).loadImage(); fm.writeImage(p, img); return img; } catch (e) { return null; }
}
async function parasha() {
  const p = fm.joinPath(dir, "parasha.txt");
  try {
    const r = new Request("https://www.sefaria.org/api/calendars?timezone=Asia/Jerusalem&diaspora=0");
    r.timeoutInterval = 10;
    const j = await r.loadJSON();
    const it = (j.calendar_items || []).find((i) => i.title && i.title.en === "Parashat Hashavua");
    if (it) { const name = it.displayValue.he.replace(/^פרשת\s*/, ""); fm.writeString(p, name); return name; }
  } catch (e) {}
  return fm.fileExists(p) ? fm.readString(p) : "—";
}

/* ---------- build the widget ---------- */
const fam = config.widgetFamily || "medium";
const small = fam === "small", large = fam === "large";
const SIZE = small ? new Size(170, 170) : large ? new Size(364, 382) : new Size(364, 170);
const w = new ListWidget();
w.url = SITE;
const ink = new Color("#3A3A40"), sub = new Color("#3A3A40", 0.6), accent = new Color("#B97A45");
const wide = SIZE.width > SIZE.height * 1.3;
const FB = { size: wide ? 60 : 52, top: 8 }; // the flower, centered above the text (same as in the app)

// background: the crumpled paper + the flower, drawn as one picture
const paper = await picture(`img/paper/${PAPER}.jpg`), flower = await picture(`img/sprigs/png/${FLOWER}.png`);
const ctx = new DrawContext(); ctx.size = SIZE; ctx.opaque = true; ctx.respectScreenScale = true;
ctx.setFillColor(new Color({ cream: "#F6EEDC", rose: "#F4E1E3", sage: "#EEF0DE", lavender: "#EEE8F0" }[PAPER])); ctx.fillRect(new Rect(0, 0, SIZE.width, SIZE.height));
if (paper) { const s = Math.max(SIZE.width / paper.size.width, SIZE.height / paper.size.height), iw = paper.size.width * s, ih = paper.size.height * s;
  ctx.drawImageInRect(paper, new Rect((SIZE.width - iw) / 2, (SIZE.height - ih) / 2, iw, ih)); }
if (flower) ctx.drawImageInRect(flower, new Rect((SIZE.width - FB.size) / 2, FB.top, FB.size, FB.size));
w.backgroundImage = ctx.getImage();
w.setPadding(FB.top + FB.size + 2, wide ? 26 : 12, 10, wide ? 26 : 12);

function line(t, font, color) {
  const s = w.addText(t); s.font = font; s.textColor = color; s.centerAlignText();
  return s;
}
w.addSpacer();
if (TYPE === "verse") {
  const [v, src] = TODAY || (CHOSEN.length ? CHOSEN[dayNum(now) % CHOSEN.length] : verseFor(now));
  const t = line(v, new Font("NewPeninimMT-Bold", small ? 15 : large ? 26 : 18), ink);
  t.minimumScaleFactor = 0.6; t.lineLimit = 3;
  w.addSpacer(6);
  line(src, Font.mediumSystemFont(small ? 10 : 11), sub);
}
if (TYPE === "chizuk") {
  const slot = Math.floor(now.getHours() / 4);
  const [ct, cs] = TODAY || (CHOSEN.length ? CHOSEN[(dayNum(now) + slot) % CHOSEN.length] : [chizukFor(now, slot), ""]);
  const t = line(ct, Font.mediumSystemFont(small ? 13 : large ? 20 : 15.5), ink);
  t.minimumScaleFactor = 0.6; t.lineLimit = 3;
  if (cs) { w.addSpacer(5); line(cs, Font.mediumSystemFont(small ? 10 : 11), sub); }
}
if (TYPE === "parasha") {
  const name = await parasha();
  const sat = new Date(now); sat.setDate(now.getDate() + (6 - now.getDay()));
  line("פרשת השבוע", Font.mediumSystemFont(11), sub);
  w.addSpacer(2);
  line(name, new Font("NewPeninimMT-Bold", small ? 24 : 28), accent);
  w.addSpacer(2);
  line(heDate(sat), Font.mediumSystemFont(11), sub);
}
w.addSpacer();

// change again at the next 4-hour mark (the encouragement) / midnight (the verse)
const next = new Date(now); next.setHours(Math.floor(now.getHours() / 4) * 4 + 4, 0, 5, 0);
w.refreshAfterDate = next;

if (config.runsInWidget) Script.setWidget(w);
else await w.presentMedium();
Script.complete();
