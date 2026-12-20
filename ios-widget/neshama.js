// הנשמה שלי · ווידג'ט לאייפון (לאפליקציית Scriptable)
// מה הווידג'ט מציג נקבע בשדה Parameter (לחיצה ארוכה על הווידג'ט ← עריכת ווידג'ט). אפשר לכתוב כמה מילים:
//   סוג:   פסוק / חיזוק / פרשה                        (ברירת מחדל: פסוק)
//   מראה:  תמונה / תכלת / מרווה / שמנת / ורוד / לילה / אפרסק   (ברירת מחדל: תמונה)
//   תוכן הפסוק: תהילים / חכמה / שניהם                  (ברירת מחדל: שניהם)
// דוגמאות: "פסוק"   "חיזוק שמנת"   "פרשה לילה"   "פסוק תהילים ורוד"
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
const P = String(args.widgetParameter || "").toLowerCase().split(/[\s,]+/).filter(Boolean);
const has = (...w) => w.some((x) => P.includes(x));
const TYPE = has("חיזוק", "chizuk") ? "chizuk" : has("פרשה", "פרשת", "parasha") ? "parasha" : "verse";
const LOOKS = { sky: ["#DCE7F4", "תכלת"], sage: ["#DCE8DA", "מרווה"], cream: ["#F3EBDC", "שמנת"], pink: ["#F7DDE4", "ורוד"], night: ["#1B2540", "לילה"], peach: ["#FBE2CB", "אפרסק"] };
let LOOK = "photo";
for (const [k, [, he]] of Object.entries(LOOKS)) if (has(k, he)) LOOK = k;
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
async function photo(name) {
  const p = fm.joinPath(dir, name + ".jpg");
  if (fm.fileExists(p)) return fm.readImage(p);
  try { const img = await new Request(SITE + "img/widgets/" + name + ".jpg").loadImage(); fm.writeImage(p, img); return img; } catch (e) { return null; }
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
w.setPadding(14, 16, 14, 16);
const dark = LOOK === "photo" || LOOK === "night";
const ink = dark ? Color.white() : new Color("#24344F");
const sub = dark ? new Color("#FFFFFF", 0.75) : new Color("#24344F", 0.6);
const accent = dark ? new Color("#E9B45A") : new Color("#C9824A");

function darkBg() { const g = new LinearGradient(); g.colors = [new Color("#202C4C"), new Color("#121A2F")]; g.locations = [0, 1]; w.backgroundGradient = g; }
function cover(img) {
  const ctx = new DrawContext(); ctx.size = SIZE; ctx.opaque = true; ctx.respectScreenScale = true;
  const s = Math.max(SIZE.width / img.size.width, SIZE.height / img.size.height), iw = img.size.width * s, ih = img.size.height * s;
  ctx.drawImageInRect(img, new Rect((SIZE.width - iw) / 2, (SIZE.height - ih) / 2, iw, ih));
  ctx.setFillColor(new Color("#0A0C19", 0.22)); ctx.fillRect(new Rect(0, 0, SIZE.width, SIZE.height));
  return ctx.getImage();
}
if (LOOK === "photo" && TYPE !== "parasha") {
  const img = await photo(TYPE === "chizuk" ? "lake_dawn" : "dusk_city");
  if (img) w.backgroundImage = cover(img); else darkBg();
} else if (dark) darkBg();
else { const g = new LinearGradient(); g.colors = [new Color(LOOKS[LOOK][0]), Color.white()]; g.locations = [0, 1]; g.startPoint = new Point(0, 0); g.endPoint = new Point(1, 1); w.backgroundGradient = g; }

function line(t, font, color) {
  const s = w.addText(t); s.font = font; s.textColor = color; s.centerAlignText();
  if (dark) { s.shadowColor = new Color("#000000", 0.4); s.shadowRadius = 3; }
  return s;
}
w.addSpacer();
if (TYPE === "verse") {
  const [v, src] = verseFor(now);
  const t = line(v, new Font("NewPeninimMT-Bold", small ? 18 : large ? 28 : 22), ink);
  t.minimumScaleFactor = 0.6; t.lineLimit = small ? 5 : 4;
  w.addSpacer(6);
  line(src, Font.mediumSystemFont(small ? 10 : 11), sub);
}
if (TYPE === "chizuk") {
  const t = line(chizukFor(now, Math.floor(now.getHours() / 4)), Font.mediumSystemFont(small ? 15 : large ? 22 : 18), ink);
  t.minimumScaleFactor = 0.6;
}
if (TYPE === "parasha") {
  const name = await parasha();
  const sat = new Date(now); sat.setDate(now.getDate() + (6 - now.getDay()));
  const sym = SFSymbol.named("scroll.fill");
  if (sym) { const im = w.addImage(sym.image); im.tintColor = accent; im.imageSize = new Size(24, 24); im.centerAlignImage(); w.addSpacer(6); }
  line("פרשת השבוע", Font.mediumSystemFont(11), sub);
  w.addSpacer(2);
  line(name, Font.boldSystemFont(small ? 24 : 30), accent);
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
