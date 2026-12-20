// Static content. Layout/order follows the original app; explanation texts are our own wording.
export const APP_NAME = "הנשמה שלי";

/* ---------- Home: prayer cards (order as in the original) ---------- */
export const CARDS = [
  { id: "modeh", title: "מודה אני", icon: "wb_twilight", color: "#F2A869", art: "sunrise",
    desc: "המילים הראשונות של הבוקר, עוד לפני שקמים מהמיטה. תודה קצרה על עוד יום של חיים.", action: "modeh" },
  { id: "tefillin", title: "תפילין", icon: "stacks", color: "#AC7B60", art: "tefillin", men: true,
    desc: "הנחת תפילין בכל בוקר של חול. אפשר להיעזר במדריך צעד אחר צעד.", action: "tefillin" },
  { id: "shacharit", title: "שחרית", icon: "light_mode", color: "#D19C4F", art: "sun",
    desc: "תפילת הבוקר: ברכות השחר, פסוקי דזמרה, קריאת שמע ותפילת העמידה.", action: "siddur:shacharit" },
  { id: "tehillim_yomi", title: "תהילים יומי", icon: "menu_book", color: "#75A28E", art: "leaves", sub: "yomi",
    desc: "חלוקה מסורתית של ספר תהילים לפי ימי החודש העברי. כך מסיימים את כל הספר בכל חודש.", action: "tehillim:yomi" },
  { id: "tehillim_ishi", title: "תהילים אישי", icon: "favorite", color: "#A57D88", art: "swirl", sub: "ishi",
    desc: "קוראים את פרק התהילים שמספרו שווה לגיל שלך ועוד אחד, ברכה אישית לשנת החיים שאת/ה בה עכשיו.", action: "tehillim:ishi" },
  { id: "mincha", title: "מנחה", icon: "sunny", color: "#DD783A", art: "flow",
    desc: "תפילת אחר הצהריים. כמה דקות של עצירה באמצע היום.", action: "siddur:mincha" },
  { id: "maariv", title: "מעריב", icon: "bedtime", color: "#65577A", art: "stars",
    desc: "תפילת הערב: קריאת שמע וברכותיה ותפילת העמידה.", action: "siddur:maariv" },
  { id: "kriat_shema", title: "קריאת שמע על המיטה", icon: "bed", color: "#5B7FA6", art: "night",
    desc: "לפני השינה: קריאת שמע ותפילות לשמירה בלילה.", action: "siddur:shema" },
];

/* ---------- Kabbalot (personal resolutions) ---------- */
export const KABBALOT = [
  { id: "modeh", title: "מודה אני", icon: "wb_twilight", color: "#F7AC72", text: "לומר מודה אני כשאני מתעורר" },
  { id: "perek", title: "פרק תהילים", icon: "book", color: "#83A896", text: "לקרוא פרק תהילים בכל יום" },
  { id: "brachot", title: "ברכות", icon: "folded_hands", color: "#DAAA68", text: "לברך לפני שאני אוכל" },
  { id: "netila", title: "נטילת ידיים", icon: "water_drop", color: "#748FAD", text: "ליטול ידיים לפני הסעודה" },
  { id: "tzedaka", title: "צדקה", icon: "favorite", color: "#AF8E99", text: "לתת צדקה בכל יום, אפילו מטבע" },
  { id: "lashon", title: "שמירת הלשון", icon: "chat_bubble", color: "#83738D", text: "לשמור על הלשון ולא לדבר רע על אחרים" },
  { id: "negia", title: "שמירת נגיעה", icon: "block", color: "#A28299", text: "לשמור נגיעה" },
  { id: "tefillin", title: "תפילין", icon: "front_hand", color: "#E48E53", text: "להניח תפילין בכל בוקר של חול", men: true },
  { id: "kippa", title: "כיפה", icon: "circle", color: "#9BA872", text: "ללבוש כיפה", men: true },
  { id: "tzitzit", title: "ציצית", icon: "apparel", color: "#5A83AF", text: "ללבוש ציצית", men: true },
  { id: "shabbat", title: "נרות שבת", icon: "local_fire_department", color: "#6E6385", text: "להדליק נרות שבת בזמן" },
];
export const KABBALA_DAYS = [2, 7, 30, 40];

/* ---------- Nusach: each one opens its own full siddur from Sefaria ----------
   Paths use the siddur's own section names, joined with " > ".
   list: true  -> open as a list of its parts instead of one long reading.
   skip: [...] -> parts left out of that reading (they have their own entry). */
export const NUSACHIM = {
  sefard: { name: "ספרד", desc: "נוסח ספרד (חסידי)", index: "Siddur_Sefard" },
  ashkenaz: { name: "אשכנז", desc: "אשכנזי", index: "Siddur_Ashkenaz" },
  edot: { name: "עדות המזרח", desc: "ספרדי ועדות המזרח", index: "Siddur_Edot_HaMizrach" },
};
export const NUSACH_ORDER = ["sefard", "ashkenaz", "edot"];

// The prayers the rest of the app links to, per nusach.
export const NUSACH_PATHS = {
  sefard: {
    shacharit: { path: "Weekday Shacharit" }, mincha: { path: "Weekday Mincha" }, maariv: { path: "Weekday Maariv" },
    shema: { path: "Bedtime Shema" }, tefillin: { path: "Upon Arising > Tefilin" },
    mazon: { path: "Birchat HaMazon > Birchat HaMazon" }, shalosh: { path: "Blessings > Me'ein Shalosh" }, nefashot: { path: "Blessings > Borei Nefashot" },
  },
  ashkenaz: {
    shacharit: { path: "Weekday > Shacharit" }, mincha: { path: "Weekday > Minchah" },
    maariv: { path: "Weekday > Maariv", skip: ["Additions for Motza'ei Shabbat", "Sefirat HaOmer", "Birkat HaLevana", "Keri'at Shema al Hamita"] },
    shema: { path: "Weekday > Maariv > Keri'at Shema al Hamita" }, tefillin: { path: "Weekday > Shacharit > Preparatory Prayers > Tefillin" },
    mazon: { path: "Berachot > Birkat HaMazon" }, shalosh: { path: "Berachot > Birkat Hanehenin > Eating" }, nefashot: { path: "Berachot > Birkat Hanehenin > Eating" },
  },
  edot: {
    shacharit: { path: "Weekday Shacharit" }, mincha: { path: "Weekday Mincha" }, maariv: { path: "Weekday Arvit" },
    shema: { path: "Bedtime Shema" }, tefillin: { path: "Weekday Shacharit > Order of Tefillin" },
    mazon: { path: "Post Meal Blessing" }, shalosh: { path: "Al Hamihya" }, nefashot: { path: "Blessings on Enjoyments" },
  },
};

/* ---------- Siddur menu (same groups for every nusach, items from that nusach's siddur) ---------- */
export const SIDDUR_GROUP_STYLE = {
  daily: { title: "תפילות יומיות", icon: "wb_twilight", tint: "#F6E3C4", ink: "#D2A764" },
  shabbat: { title: "שבת", icon: "auto_awesome", tint: "#E7E2F3", ink: "#8E80C2" },
  chagim: { title: "חגים", icon: "star", tint: "#FBE3D3", ink: "#E2874A" },
  brachot: { title: "ברכות", icon: "folded_hands", tint: "#E3EEE6", ink: "#6E9A82" },
  more: { title: "עוד", icon: "more_horiz", tint: "#ECEAEA", ink: "#8C8F96" },
};
const L = { list: true };
export const SIDDUR_MENUS = {
  sefard: {
    daily: [["Upon Arising", "wb_twilight"], ["Weekday Shacharit", "wb_twilight"], ["Weekday Mincha", "sunny"],
      ["Weekday Maariv", "bedtime"], ["Kiddush Levanah", "dark_mode"], ["Bedtime Shema", "bed"]],
    shabbat: [["Shabbat Candle Lighting", "water_drop"], ["Shabbat Eve Mincha", "sunny"], ["Kabbalat Shabbat", "auto_awesome"],
      ["Shabbat Eve Maariv", "bedtime"], ["Shabbat Evening Meal", "restaurant"], ["Shabbat Morning Services", "wb_twilight"],
      ["Musaf", "auto_stories"], ["Shabbat Day Meal", "restaurant"], ["Shabbat Mincha", "sunny"], ["Third Meal", "restaurant"],
      ["Motzaei Shabbat", "dark_mode"]],
    chagim: [["Lag BaOmer Songs", "music_note", L], ["Shaking Lulav", "eco"], ["Rosh Chodesh", "dark_mode"], ["Holidays", "star"],
      ["Nissan", "eco"], ["Pesach Haggadah", "menu_book"], ["Sukkot", "cottage"], ["Simchat Torah", "celebration"],
      ["Shavuot", "local_florist"], ["Yotzerot", "auto_stories", L], ["Chanukah", "local_fire_department"], ["Purim", "theater_comedy"],
      ["Fast Days", "water_drop", L]],
    brachot: [["Various Blessings", "folded_hands", L], ["Mealtime Blessings", "restaurant"], ["Birchat HaMazon", "restaurant"],
      ["Blessings", "folded_hands", L], ["Eruv Tavshilin", "eco"]],
    more: [["Additional Prayers", "menu_book"], ["Torah Readings", "menu_book", L], ["Priestly Blessing", "folded_hands"],
      ["Various Prayers & Segulot", "menu_book", L]],
  },
  ashkenaz: {
    daily: [["Weekday > Shacharit > Preparatory Prayers", "wb_twilight", { he: "סדר השכמת הבוקר" }], ["Weekday > Shacharit", "wb_twilight", { he: "שחרית לימות החול" }],
      ["Weekday > Minchah", "sunny", { he: "מנחה לימות החול" }], ["Weekday > Maariv", "bedtime", { he: "מעריב לימות החול", skip: NUSACH_PATHS.ashkenaz.maariv.skip }],
      ["Weekday > Maariv > Sefirat HaOmer", "calendar_month"], ["Weekday > Maariv > Birkat HaLevana", "dark_mode"],
      ["Weekday > Maariv > Keri'at Shema al Hamita", "bed"]],
    shabbat: [["Shabbat > Kabbalat Shabbat", "auto_awesome"], ["Shabbat > Maariv", "bedtime", { he: "מעריב לשבת" }], ["Shabbat > Shabbat Evening", "restaurant"],
      ["Shabbat > Shacharit", "wb_twilight", { he: "שחרית לשבת" }], ["Shabbat > Musaf LeShabbat", "auto_stories"], ["Shabbat > Daytime Meal", "restaurant"],
      ["Shabbat > Minchah", "sunny", { he: "מנחה לשבת" }], ["Shabbat > Third Meal", "restaurant"], ["Shabbat > Havdalah", "dark_mode"]],
    chagim: [["Festivals > Rosh Chodesh", "dark_mode"], ["Festivals > Shalosh Regalim", "star"], ["Festivals > Prayer for Dew", "water_drop"],
      ["Festivals > Prayer for Rain", "rainy"], ["Festivals > Sukkot", "cottage"], ["Festivals > Chanukah", "local_fire_department"],
      ["Festivals > Selichot", "water_drop", L]],
    brachot: [["Berachot > Birkat HaMazon", "restaurant"], ["Berachot > Birkat Hanehenin", "folded_hands", L], ["Berachot > Birkhot Hamitzvot", "folded_hands"],
      ["Berachot > Tefillat HaDerech", "directions_car"], ["Berachot > Asher Yatzar Etchem Badin", "folded_hands"], ["Berachot > Havinenu", "menu_book"]],
    more: [["Kaddish", "menu_book", L]],
  },
  edot: {
    daily: [["Preparatory Prayers", "wb_twilight"], ["Weekday Shacharit", "wb_twilight"], ["Additions for Shacharit", "menu_book"],
      ["Weekday Mincha", "sunny"], ["Weekday Arvit", "bedtime"], ["Counting of the Omer", "calendar_month"],
      ["Blessing of the Moon", "dark_mode"], ["Bedtime Shema", "bed"], ["The Midnight Rite", "nights_stay"]],
    shabbat: [["Shabbat Candle Lighting", "water_drop"], ["Song of Songs", "menu_book"], ["Kabbalat Shabbat", "auto_awesome"],
      ["Shabbat Arvit", "bedtime"], ["Shabbat Evening", "restaurant"], ["Shabbat Shacharit", "wb_twilight"], ["Shabbat Mussaf", "auto_stories"],
      ["Daytime Meal", "restaurant"], ["Shabbat Mincha", "sunny"], ["Third Meal", "restaurant"], ["Havdalah", "dark_mode"],
      ["Mishna Study for Shabbat", "menu_book", L]],
    chagim: [["Rosh Hodesh", "dark_mode"], ["Prayers for Three Festivals", "star"], ["Hanukkah", "local_fire_department"],
      ["Purim", "theater_comedy"], ["Nissan", "eco"], ["Fast Days and Mourning", "water_drop", L]],
    brachot: [["Post Meal Blessing", "restaurant"], ["Al Hamihya", "restaurant"], ["Blessings on Enjoyments", "folded_hands"],
      ["Assorted Blessings and Prayers", "folded_hands", L]],
    more: [],
  },
};

/* ---------- Blessings guide ---------- */
export const BRACHOT = [
  { id: "motzi", title: "המוציא", sub: "לחם, חלה ופיתה", imgs: ["flatbread", "bread"],
    first: "בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, הַמּוֹצִיא לֶחֶם מִן הָאָרֶץ.",
    after: "ברכת המזון", afterKey: "mazon",
    note: "לפני אכילת לחם נוטלים ידיים ומברכים \"על נטילת ידיים\". המוציא פוטרת את כל מה שאוכלים בתוך הסעודה." },
  { id: "mezonot", title: "מזונות", sub: "מאפים, עוגות ופסטה", imgs: ["shortcake", "cookie", "croissant", "spaghetti"],
    first: "בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, בּוֹרֵא מִינֵי מְזוֹנוֹת.",
    after: "על המחיה (ברכה מעין שלוש)", afterKey: "shalosh",
    note: "על מאפים ומאכלים מחמשת מיני דגן: חיטה, שעורה, כוסמין, שיבולת שועל ושיפון." },
  { id: "gefen", title: "הגפן", sub: "יין ומיץ ענבים", imgs: ["wine_glass", "grapes"],
    first: "בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, בּוֹרֵא פְּרִי הַגָּפֶן.",
    after: "על הגפן (ברכה מעין שלוש)", afterKey: "shalosh",
    note: "ברכת הגפן על היין פוטרת שאר משקאות ששותים באותה שעה." },
  { id: "etz", title: "העץ", sub: "פירות שגדלים על העץ", imgs: ["red_apple", "tangerine", "olive", "grapes", "peach"],
    first: "בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, בּוֹרֵא פְּרִי הָעֵץ.",
    after: "בורא נפשות (ועל שבעת המינים: על העץ)", afterKey: "nefashot",
    note: "על פירות של עץ שגזעו נשאר משנה לשנה. על ענבים, תאנים, רימונים, זיתים ותמרים מברכים אחר כך \"על העץ\"." },
  { id: "adama", title: "האדמה", sub: "ירקות ופירות שגדלים באדמה", imgs: ["watermelon", "strawberry", "banana", "carrot", "cucumber", "tomato"],
    first: "בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, בּוֹרֵא פְּרִי הָאֲדָמָה.",
    after: "בורא נפשות", afterKey: "nefashot",
    note: "על ירקות, קטניות ופירות שהצמח שלהם לא נשאר משנה לשנה, כמו בננה, תות ואבטיח." },
  { id: "shehakol", title: "שהכל", sub: "שתייה, בשר, חלב וכל השאר", imgs: ["glass_of_milk", "hot_beverage", "chocolate_bar", "cheese_wedge"],
    first: "בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, שֶׁהַכֹּל נִהְיָה בִּדְבָרוֹ.",
    after: "בורא נפשות", afterKey: "nefashot",
    note: "על כל מה שלא גדל מהאדמה, ועל מאכלים ומשקאות שאין להם ברכה מיוחדת." },
];
// Food search: name -> category id
export const FOODS = {
  "לחם": "motzi", "חלה": "motzi", "פיתה": "motzi", "לחמניה": "motzi", "בגט": "motzi", "טוסט": "motzi", "מצה": "motzi",
  "עוגה": "mezonot", "עוגיות": "mezonot", "עוגייה": "mezonot", "קרואסון": "mezonot", "פסטה": "mezonot", "ספגטי": "mezonot", "בורקס": "mezonot",
  "פיצה": "mezonot", "קרקר": "mezonot", "ופל": "mezonot", "דגני בוקר": "mezonot", "קוסקוס": "mezonot", "בייגלה": "mezonot", "רוגלך": "mezonot",
  "יין": "gefen", "מיץ ענבים": "gefen",
  "תפוח": "etz", "תפוז": "etz", "קלמנטינה": "etz", "אגס": "etz", "אפרסק": "etz", "שזיף": "etz", "ענבים": "etz", "זיתים": "etz",
  "תמרים": "etz", "רימון": "etz", "תאנה": "etz", "אגוזים": "etz", "שקדים": "etz", "דובדבנים": "etz", "מנגו": "etz", "אבוקדו": "etz", "לימון": "etz",
  "בננה": "adama", "תות": "adama", "אבטיח": "adama", "מלון": "adama", "גזר": "adama", "מלפפון": "adama", "עגבניה": "adama", "עגבנייה": "adama",
  "תפוח אדמה": "adama", "צ'יפס": "adama", "חסה": "adama", "פלפל": "adama", "בוטנים": "adama", "תירס": "adama", "אננס": "adama", "פופקורן": "adama",
  "מים": "shehakol", "חלב": "shehakol", "קפה": "shehakol", "תה": "shehakol", "שוקולד": "shehakol", "גבינה": "shehakol", "בשר": "shehakol",
  "עוף": "shehakol", "דג": "shehakol", "ביצה": "shehakol", "יוגורט": "shehakol", "מיץ תפוזים": "shehakol", "קולה": "shehakol", "סוכריה": "shehakol",
  "גלידה": "shehakol", "פטריות": "shehakol", "שניצל": "shehakol", "במבה": "shehakol",
};

/* ---------- Tefillin guide: 11 steps (our own wording) ---------- */
export const TEFILLIN_STEPS = [
  { title: "הכנה", art: "bag", text: "נוטלים ידיים ועומדים. מוציאים מהנרתיק קודם את התפילין של יד: הבית עם תא אחד ורצועה ארוכה. התפילין של ראש, שהקשר שלהן יוצר לולאה, נשארות בנרתיק בינתיים. מפשילים את השרוול כך שהבית יונח ישירות על העור.",
    more: { q: "יש הנוהגים לומר תפילה לשם ייחוד", a: "לְשֵׁם יִחוּד קוּדְשָׁא בְּרִיךְ הוּא וּשְׁכִינְתֵּיהּ, בִּדְחִילוּ וּרְחִימוּ, לְיַחֵד שֵׁם י\"ה בְּו\"ה בְּיִחוּדָא שְׁלִים, בְּשֵׁם כָּל יִשְׂרָאֵל." } },
  { title: "מקום התפילין של יד", art: "arm", text: "מניחים את הבית על השריר העליון של הזרוע ({hand}), באמצע הזרוע ובהטיה קלה לכיוון הלב. הקשר צמוד לבית, ואין חציצה בין הבית לעור." },
  { title: "ברכה על תפילין של יד", art: "bless", text: "לפני שמהדקים, מברכים:",
    verse: "בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לְהָנִיחַ תְּפִלִּין." },
  { title: "הידוק", art: "tighten", text: "מיד אחרי הברכה מהדקים את הרצועה סביב הזרוע, כך שהבית יישאר יציב במקומו. מהברכה ועד הנחת התפילין של ראש לא מדברים." },
  { title: "שבע כריכות", art: "wrap", text: "כורכים את הרצועה שבע פעמים סביב האמה, בין המרפק לשורש כף היד. את שאר הרצועה מסובבים סביב כף היד בינתיים." },
  { title: "תפילין של ראש", art: "head", text: "מוציאים את התפילין של ראש ומניחים את הבית מעל המצח, בתחילת מקום צמיחת השיער, באמצע הראש מול בין העיניים. הקשר יושב מאחור, בבסיס הגולגולת." },
  { title: "רצועות הראש", art: "straps", text: "מסדרים את שתי הרצועות כך שיירדו לפנים, משני צידי הצוואר, והצד השחור כלפי חוץ. ממששים את התפילין של ראש ואומרים:",
    verse: "בָּרוּךְ שֵׁם כְּבוֹד מַלְכוּתוֹ לְעוֹלָם וָעֶד." },
  { title: "כריכה על האצבע", art: "finger", text: "חוזרים לרצועה של יד: כורכים שלוש כריכות סביב האצבע האמצעית, אחת בפרק התחתון ושתיים בפרק האמצעי, ואומרים:",
    verse: "וְאֵרַשְׂתִּיךְ לִי לְעוֹלָם, וְאֵרַשְׂתִּיךְ לִי בְּצֶדֶק וּבְמִשְׁפָּט וּבְחֶסֶד וּבְרַחֲמִים, וְאֵרַשְׂתִּיךְ לִי בֶּאֱמוּנָה, וְיָדַעַתְּ אֶת יְיָ." },
  { title: "קריאת שמע", art: "pray", text: "עם התפילין קוראים קריאת שמע, לפחות את הפסוק הראשון, ומתפללים. אפשר להמשיך לתפילת שחרית מהסידור.",
    verse: "שְׁמַע יִשְׂרָאֵל יְיָ אֱלֹהֵינוּ יְיָ אֶחָד." },
  { title: "הסרה", art: "remove", text: "מסירים בסדר הפוך: קודם פותחים את הכריכות שעל האצבע, אחר כך מסירים את התפילין של ראש, ורק בסוף את התפילין של יד." },
  { title: "שמירה", art: "fold", text: "כורכים את הרצועות סביב הבתים בעדינות ומחזירים לנרתיק: של ראש ושל יד כל אחת במקומה. נשמור עליהן בכבוד עד מחר בבוקר." },
];

/* ---------- Chat suggestions (as in the original) ---------- */
export const CHAT_SUGGESTIONS = [
  { icon: "favorite", text: "איזה פרק תהילים עוזר לחרדה?" }, { icon: "ecg_heart", text: "תפילה לרפואת חולה" },
  { icon: "family_restroom", text: "פרק תהילים לילדים שלי" }, { icon: "trending_up", text: "תהילים לפרנסה" },
  { icon: "menu_book", text: "ספר לי סיפור מרתק מהתנ\"ך" }, { icon: "auto_awesome", text: "ספר לי על פרק תהילים מיוחד" },
  { icon: "shield", text: "איזה פרק תהילים לשמירה?" }, { icon: "volunteer_activism", text: "אני רוצה להודות לה'" },
];

/* ---------- Tanakh books (Sefaria names) ---------- */
export const TANAKH = [
  ["תורה", [["Genesis", "בראשית", 50], ["Exodus", "שמות", 40], ["Leviticus", "ויקרא", 27], ["Numbers", "במדבר", 36], ["Deuteronomy", "דברים", 34]]],
  ["נביאים", [["Joshua", "יהושע", 24], ["Judges", "שופטים", 21], ["I Samuel", "שמואל א", 31], ["II Samuel", "שמואל ב", 24], ["I Kings", "מלכים א", 22],
    ["II Kings", "מלכים ב", 25], ["Isaiah", "ישעיהו", 66], ["Jeremiah", "ירמיהו", 52], ["Ezekiel", "יחזקאל", 48], ["Hosea", "הושע", 14], ["Joel", "יואל", 4],
    ["Amos", "עמוס", 9], ["Obadiah", "עובדיה", 1], ["Jonah", "יונה", 4], ["Micah", "מיכה", 7], ["Nahum", "נחום", 3], ["Habakkuk", "חבקוק", 3],
    ["Zephaniah", "צפניה", 3], ["Haggai", "חגי", 2], ["Zechariah", "זכריה", 14], ["Malachi", "מלאכי", 3]]],
  ["כתובים", [["Psalms", "תהילים", 150], ["Proverbs", "משלי", 31], ["Job", "איוב", 42], ["Song of Songs", "שיר השירים", 8], ["Ruth", "רות", 4],
    ["Lamentations", "איכה", 5], ["Ecclesiastes", "קהלת", 12], ["Esther", "אסתר", 10], ["Daniel", "דניאל", 12], ["Ezra", "עזרא", 10],
    ["Nehemiah", "נחמיה", 13], ["I Chronicles", "דברי הימים א", 29], ["II Chronicles", "דברי הימים ב", 36]]],
];

/* ---------- Wallpaper verses ---------- */
export const WALL_VERSES = [
  { title: "מִזְמוֹר לְתוֹדָה", ref: "Psalms.100" }, { title: "שִׁיר לַמַּעֲלוֹת", ref: "Psalms.121" },
  { title: "מוֹדֶה אֲנִי", text: "מוֹדֶה אֲנִי לְפָנֶיךָ מֶלֶךְ חַי וְקַיָּם, שֶׁהֶחֱזַרְתָּ בִּי נִשְׁמָתִי בְּחֶמְלָה, רַבָּה אֱמוּנָתֶךָ." },
  { title: "אָנָּא בְּכֹחַ", text: "אָנָּא בְּכֹחַ גְּדֻלַּת יְמִינְךָ תַּתִּיר צְרוּרָה. קַבֵּל רִנַּת עַמְּךָ שַׂגְּבֵנוּ טַהֲרֵנוּ נוֹרָא." },
  { title: "בִּרְכַּת כֹּהֲנִים", text: "יְבָרֶכְךָ יְיָ וְיִשְׁמְרֶךָ. יָאֵר יְיָ פָּנָיו אֵלֶיךָ וִיחֻנֶּךָּ. יִשָּׂא יְיָ פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם." },
  { title: "שְׁמַע יִשְׂרָאֵל", text: "שְׁמַע יִשְׂרָאֵל יְיָ אֱלֹהֵינוּ יְיָ אֶחָד." },
];

/* ---------- Wallpaper (טפט עם פסוק) + widgets: paper colors (img/paper/<key>.jpg), soft colors, flowers ---------- */
export const WALL_PAPERS = [["שמנת", "#F6EEDC", "cream"], ["ורדרד", "#F4E1E3", "rose"], ["מרווה", "#EEF0DE", "sage"], ["לבנדר", "#EEE8F0", "lavender"]];
export const WALL_SOFT = [["אפרסק", ["#FBE3D0", "#F6C9A9"]], ["שקיעה", ["#FCE6C9", "#E8B9C9"]], ["ים", ["#DDEBF2", "#B9D3E6"]], ["חול", ["#F5EBDD", "#E4D2B8"]]];
export const SPRIGS = ["sprig_peony", "sprig_wild", "sprig_rose", "sprig_lavender", "sprig_breath", "sprig_olive"]; // hand-painted style sprigs (img/sprigs/png)
