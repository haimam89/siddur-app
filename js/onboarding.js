import { $, $$, esc, icon, heNum, nameLetters, verses119ForLetter } from "./util.js";
import { S, save, finishOnboarding } from "./app.js";
import { APP_NAME } from "./data.js";

const app = $("#app");
const man = () => S.gender !== "woman";
const g = (m, w) => (man() ? m : w);

const SLIDES = [
  { img: ["dove", "herb"], title: `ברוך הבא ל<span class="accent">${APP_NAME}</span>.`, },
  { img: ["scroll", "sparkles"], title: `תהילים לכל רגע.<br>פרק יומי, פרק אישי<br>ו<span class="accent">הסבר</span> לכל פסוק.` },
  { img: ["open_book", "candle"], title: `כמה רגעים של שקט ביום.<br>תפילה, תהילים וצעדים<br>קטנים של <span class="accent">אמונה</span>.` },
  { img: ["sunrise_over_mountains", "sparkles"], title: `יום אחרי יום,<br>בונים <span class="accent">חיבור</span> שמחזיק.` },
];

const STEPS = ["intro", "gender", "nusach", "age", "name", "freq", "meaning", "level", "prep", "plan", "ask", "vision", "remind"];
const QSTEPS = ["gender", "nusach", "age", "name", "freq", "meaning", "level"];
let step = 0, slide = 0;

export function startOnboarding() { step = 0; slide = 0; render(); }

function shell(inner, { progress = true, backBtn = true, cta = "המשך", ctaOn = true, soft = true } = {}) {
  const qi = QSTEPS.indexOf(STEPS[step]);
  const prog = progress && qi >= 0 ? `<div class="ob-top">${backBtn && qi > 0 ? `<button class="ob-back" data-a="back">${icon("chevron_right")}</button>` : ""}
    <div class="ob-prog"><i style="width:${((qi + 1) / (QSTEPS.length + 1)) * 100}%"></i></div></div>` : `<div style="height:40px"></div>`;
  return `<div class="ob">${prog}${inner}<div class="bottom-space"></div></div>
    ${cta ? `<div class="bottom-cta"><button class="btn" data-a="next" ${ctaOn ? "" : "disabled"}>${cta}</button></div>` : ""}`;
}

function option(val, label, ic, cur) {
  return `<button class="opt ${cur === val ? "sel" : ""}" data-v="${val}"><span class="oi">${icon(ic)}</span><span class="lbl">${label}</span><span class="radio"></span></button>`;
}

function render(dir = 1) {
  app.innerHTML = "";
  const el = document.createElement("div");
  el.className = "screen soft " + (dir > 0 ? "enter" : "fade");
  app.appendChild(el);
  const s = STEPS[step];
  VIEWS[s](el);
  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    if (b.dataset.a === "next" && !b.disabled) next();
    if (b.dataset.a === "back") prev();
  });
}
function next() { if (step < STEPS.length - 1) { step++; render(1); } else finishOnboarding(); }
function prev() { if (step > 0) { step--; render(-1); } }

const VIEWS = {
  intro(el) {
    const sl = SLIDES[slide];
    const art = sl.img.length ? `<div style="position:relative;height:330px;margin-top:20px">
        <div style="position:absolute;inset:40px 30px 10px;border-radius:50%;background:radial-gradient(circle,#FBE0CB 0%,rgba(251,224,203,0) 70%)"></div>
        <img src="img/fluent/${sl.img[0]}.png" alt="" style="position:absolute;width:200px;left:50%;top:58%;transform:translate(-50%,-50%);filter:drop-shadow(0 14px 16px rgba(150,100,60,.22))">
        <img src="img/fluent/${sl.img[1]}.png" alt="" style="position:absolute;width:86px;right:34px;top:22px;filter:drop-shadow(0 8px 10px rgba(150,100,60,.2))"></div>` : "";
    el.innerHTML = `<div class="ob">
        <div class="ob-top" style="justify-content:space-between"><span class="flag">${FLAG}</span><div class="dots" style="flex:1;margin-left:52px">${SLIDES.map((_, i) => `<i class="${i === slide ? "on" : ""}"></i>`).join("")}</div></div>
        <h1 style="font-size:28px;margin-top:40px">${sl.title}</h1>${art}<div class="bottom-space"></div></div>
      <div class="bottom-cta"><button class="btn" data-a="slide">המשך</button></div>`;
    const go = (d) => { slide += d; if (slide >= SLIDES.length) { slide = SLIDES.length - 1; next(); return; } if (slide < 0) slide = 0; else render(d); };
    $("[data-a=slide]", el).onclick = () => go(1);
    let x0 = null;
    el.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx > 0 ? 1 : -1); x0 = null; });
  },
  gender(el) {
    el.innerHTML = shell(`<h1>קצת עלייך</h1><p class="sub">זה עוזר לנו להציג תפילות ומנהגים שמתאימים לך.</p>
      ${option("woman", "אישה", "woman", S.gender)}${option("man", "גבר", "man", S.gender)}`, { ctaOn: !!S.gender });
    pick(el, (v) => { S.gender = v; save(); });
  },
  nusach(el) {
    el.innerHTML = shell(`<h1>${g("באיזה נוסח אתה מתפלל?", "באיזה נוסח את מתפללת?")}</h1><p class="sub">הסידור והתפילות יוצגו בנוסח שלך. אפשר לשנות בכל רגע בהגדרות.</p>
      ${option("sefard", "נוסח ספרד", "auto_stories", S.nusach)}${option("ashkenaz", "נוסח אשכנז", "menu_book", S.nusach)}${option("edot", "עדות המזרח (ספרדי)", "import_contacts", S.nusach)}`, { ctaOn: !!S.nusach });
    pick(el, (v) => { S.nusach = v; save(); });
  },
  age(el) {
    const ages = []; for (let a = 8; a <= 120; a++) ages.push(a);
    el.innerHTML = shell(`<h1>${g("בן כמה אתה?", "בת כמה את?")}</h1><p class="sub">לפי הגיל נבחר ${g("עבורך", "עבורך")} את פרק התהילים האישי היומי.</p>
      <div style="position:relative"><div class="wheel-hl" style="top:144px;left:2px;right:2px"></div>
      <div class="wheel" id="wheel"><div style="height:144px"></div>${ages.map((a) => `<div data-age="${a}">${a}</div>`).join("")}<div style="height:144px"></div></div></div>`);
    const w = $("#wheel", el);
    const rows = $$("[data-age]", w);
    const idx = ages.indexOf(+S.age || 20);
    requestAnimationFrame(() => { w.scrollTop = idx * 41; mark(); });
    function mark() {
      const i = Math.round(w.scrollTop / 41);
      rows.forEach((r, k) => { r.classList.toggle("sel", k === i); r.style.opacity = Math.max(.25, 1 - Math.abs(k - i) * .28); });
      S.age = ages[Math.max(0, Math.min(ages.length - 1, i))];
    }
    w.addEventListener("scroll", () => { mark(); clearTimeout(mark.t); mark.t = setTimeout(save, 150); });
    rows.forEach((r, k) => (r.onclick = () => w.scrollTo({ top: k * 41, behavior: "smooth" })));
  },
  name(el) {
    el.innerHTML = shell(`<h1>מה השם העברי ${g("שלך", "שלך")}?</h1><p class="sub">נשמור לך פרק תהילים אישי, לפי האותיות בשמך.</p>
      <input class="name-in" id="nm" value="${esc(S.name)}" autocomplete="off" enterkeyhint="done" placeholder="">
      <div class="name-hint" id="hint"></div>`, { ctaOn: nameLetters(S.name).length > 0 });
    const inp = $("#nm", el), hint = $("#hint", el), btn = $("[data-a=next]", el);
    const upd = () => {
      S.name = inp.value.trim(); save();
      const L = nameLetters(S.name);
      btn.disabled = !L.length;
      if (!L.length) { hint.textContent = ""; return; }
      const v = L.map((l) => verses119ForLetter(l));
      hint.textContent = L.length === 1 ? `אותיות שמך מובילות לפסוקים ${heNum(v[0].from)}-${heNum(v[0].to)} בפרק קי"ט`
        : `אותיות שמך מובילות ל-${L.length} קטעים בפרק קי"ט`;
    };
    inp.oninput = upd; upd();
    inp.onkeydown = (e) => { if (e.key === "Enter" && !btn.disabled) next(); };
    setTimeout(() => inp.focus(), 350);
  },
  freq(el) {
    el.innerHTML = shell(`<h1>באיזו תדירות ${g("אתה אומר", "את אומרת")}<br>תהילים היום?</h1><p class="sub">אין שיפוט. רק נקודת התחלה.</p>
      ${option("none", g("עוד לא. אני מתחיל עכשיו", "עוד לא. אני מתחילה עכשיו"), "dark_mode", S.freq)}
      ${option("some", g("לפעמים, כשאני מרגיש צורך", "לפעמים, כשאני מרגישה צורך"), "eco", S.freq)}
      ${option("daily", "כמעט כל יום", "water_drop", S.freq)}`, { ctaOn: !!S.freq });
    pick(el, (v) => { S.freq = v; save(); });
  },
  meaning(el) {
    el.innerHTML = shell(`<h1>מה הכי משמעותי עבורך?</h1><p class="sub">נתאים את המסע היומי לשם, בעדינות.</p>
      ${option("calm", "שקט ורוגע בתוך היום", "spa", S.meaning)}
      ${option("habit", "הרגל קבוע של תפילה ותהילים", "event_repeat", S.meaning)}
      ${option("learn", "להבין יותר את מה שאני קורא", "lightbulb", S.meaning)}`, { ctaOn: !!S.meaning });
    pick(el, (v) => { S.meaning = v; save(); });
  },
  level(el) {
    el.innerHTML = shell(`<h1>איך הולך לך עם העברית?</h1><p class="sub">עברית מקראית שונה מהעברית של היום. זה לגמרי בסדר לקרוא בלי להבין הכל.</p>
      ${option("most", g("אני מבין את רוב המילים", "אני מבינה את רוב המילים"), "check_circle", S.level)}
      ${option("part", g("קולט חלק, מפספס הרבה", "קולטת חלק, מפספסת הרבה"), "search", S.level)}
      ${option("read", g("אני קורא את המילים בלי להבין", "אני קוראת את המילים בלי להבין"), "help", S.level)}`, { ctaOn: !!S.level });
    pick(el, (v) => { S.level = v; save(); });
  },
  prep(el) {
    const items = ["מתאימים למסורת שלך", "בונים את הקצב היומי שלך", "בוחרים לך את הפרקים האישיים", "מכינים את התזכורות שלך"];
    el.innerHTML = `<div class="ob" style="justify-content:center;padding-bottom:60px">
      <div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#F8DCC7" stroke-width="5"/>
        <circle id="arc" cx="50" cy="50" r="44" fill="none" stroke="#E99A5F" stroke-width="5" stroke-linecap="round" stroke-dasharray="276.5" stroke-dashoffset="276.5" style="transition:stroke-dashoffset .6s"/></svg>${icon("auto_awesome")}</div>
      <h1 style="font-size:22px;margin:0 0 30px">מכינים את המסע שלך</h1>
      <div class="checks">${items.map((t) => `<div class="wait"><span class="ci"></span>${t}</div>`).join("")}</div></div>`;
    const rows = $$(".checks div", el), arc = $("#arc", el);
    let i = 0;
    const tick = () => {
      rows.forEach((r, k) => (r.className = k < i ? "done" : k === i ? "run" : "wait"));
      arc.style.strokeDashoffset = 276.5 * (1 - i / items.length);
      if (i++ < items.length) setTimeout(tick, 1100); else setTimeout(next, 500);
    };
    tick();
  },
  plan(el) {
    el.innerHTML = shell(`<div class="center" style="color:var(--orange-ink);font-size:15px;font-weight:600">התוכנית שלך מוכנה</div>
      <h1 style="margin-top:12px">${esc(S.name || "")}${S.name ? ", " : ""}זה נבנה בשבילך</h1>
      <div class="card" style="padding:18px 18px 12px;margin-top:20px">
        <div style="font-weight:700;color:var(--navy);font-size:16px">החיבור היומי שלך</div>
        <svg viewBox="0 0 300 180" style="width:100%;margin-top:6px;overflow:visible">
          <defs><filter id="gl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter></defs>
          <path d="M290,135 C220,138 170,128 120,95 C80,68 50,40 18,35" fill="none" stroke="#E99A5F" stroke-width="7" opacity=".35" filter="url(#gl)"/>
          <path id="curve" d="M290,135 C220,138 170,128 120,95 C80,68 50,40 18,35" fill="none" stroke="#E99A5F" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="400" stroke-dashoffset="400" style="transition:stroke-dashoffset 1.6s ease"/>
          <path d="M290,135 C230,132 140,122 18,95" fill="none" stroke="#BDBDC4" stroke-width="2" stroke-dasharray="6 6"/>
          <circle cx="290" cy="135" r="4" fill="#8B8B92"/><circle cx="18" cy="35" r="6" fill="#E99A5F"/>
          <rect x="18" y="-2" width="64" height="26" rx="13" fill="#E99A5F"/><text x="50" y="16" text-anchor="middle" fill="#fff" font-size="13" font-weight="700" font-family="Noto Sans Hebrew">בכל יום</text>
          <text x="40" y="88" fill="#8B8B92" font-size="13" font-family="Noto Sans Hebrew">לבד</text>
          <text x="290" y="172" text-anchor="end" fill="#6B7385" font-size="13" font-family="Noto Sans Hebrew">היום</text>
          <text x="150" y="172" text-anchor="middle" fill="#6B7385" font-size="13" font-family="Noto Sans Hebrew">שבוע 1</text>
          <text x="10" y="172" fill="#6B7385" font-size="13" font-family="Noto Sans Hebrew">חודש 1</text>
        </svg></div>
      <p class="sub" style="margin-top:24px;color:var(--ink)">הרגל קטן שחוזר <span class="accent">כל יום</span> מחזיק יותר מרגע גדול אחד.</p>
      <p class="sub" style="color:var(--ink);margin-top:-8px">תזכורות, <span class="accent">הדרכה להנחת תפילין</span> וצ'אט שמסביר כל פסוק, שמלווים ${g("אותך", "אותך")} יום אחרי יום.</p>`,
      { progress: false, cta: "בואו נראה איך זה עובד" });
    requestAnimationFrame(() => setTimeout(() => ($("#curve", el).style.strokeDashoffset = 0), 150));
  },
  ask(el) {
    el.innerHTML = shell(`<div class="center" style="color:var(--orange-ink);font-size:15px;font-weight:600">המלווה שלך</div>
      <h1 style="margin-top:10px">שאל כל שאלה</h1><p class="sub">הבן כל תפילה או פסוק, ומצא את הפרק הנכון לכל רגע.</p>
      <div style="display:flex;flex-direction:column">
        <div class="bub me" style="opacity:0;transition:.4s" id="q">איזה פרק תהילים עוזר לחרדה?</div>
        <div class="bub ai" style="opacity:0;transition:.4s" id="a">כשמרגישים חרדה, <span class="ref">תהילים כ"ג</span> הוא הפרק המוכר ביותר להרגעה. "גַּם כִּי אֵלֵךְ בְּגֵיא צַלְמָוֶת לֹא אִירָא רָע כִּי אַתָּה עִמָּדִי" מלווה אנשים כבר אלפי שנים ברגעים הקשים.

גם <span class="ref">תהילים קכ"א</span>, "שִׁיר לַמַּעֲלוֹת", נאמר הרבה לשמירה ולביטחון.</div></div>`, { progress: false });
    setTimeout(() => ($("#q", el).style.opacity = 1), 300);
    setTimeout(() => ($("#a", el).style.opacity = 1), 1200);
  },
  vision(el) {
    el.innerHTML = shell(`<h1 style="margin-top:40px">יחד נבנה את החזון</h1>
      <p class="sub" style="color:var(--ink)">${APP_NAME} נבנתה בשביל כל מי שרוצה ש<span class="accent">החיים היהודיים היומיומיים</span> ירגישו פשוטים וקרובים.</p>
      <div style="position:relative;height:300px"><img src="img/fluent/folded_hands_3d_default.png" alt="" style="position:absolute;width:170px;left:50%;top:50%;transform:translate(-50%,-50%);filter:drop-shadow(0 14px 16px rgba(150,100,60,.22))">
      <img src="img/fluent/sparkles.png" alt="" style="position:absolute;width:70px;right:40px;top:20px"></div>
      <p class="sub" style="color:var(--ink)">בלי מנויים ובלי פרסומות. <span class="accent">רק את/ה והתפילה.</span></p>`, { progress: false });
  },
  remind(el) {
    el.innerHTML = shell(`<h1 style="margin-top:40px">נזכיר לך כשמגיע הזמן</h1>
      <p class="sub">תזכורות ל<span class="accent">זמני תפילה</span>, לפרקי התהילים היומיים ולקבלות שלך, בזמנים שנוחים לך.</p>
      <p class="sub" style="color:var(--orange-ink);font-weight:700;margin-top:-10px">בשבת אנחנו שותקים.</p>
      <p class="sub" style="margin-top:-10px">אפשר לשנות זמנים או לכבות בכל רגע בהגדרות.</p>
      <div style="position:relative;height:280px"><div style="position:absolute;inset:30px 40px;border-radius:50%;background:radial-gradient(circle,#F6DCC5 0%,rgba(246,220,197,0) 70%)"></div>
      <img src="img/fluent/bell.png" alt="" style="position:absolute;width:170px;left:50%;top:52%;transform:translate(-50%,-50%) rotate(-8deg);filter:drop-shadow(0 14px 16px rgba(150,100,60,.25))">
      <img src="img/fluent/herb.png" alt="" style="position:absolute;width:80px;left:40px;bottom:20px;transform:rotate(-20deg)"></div>`,
      { progress: false, cta: "המשך" });
    $("[data-a=next]", el).dataset.a = "remind";
    $("[data-a=remind]", el).onclick = async () => {
      try {
        const N = await import("./notify.js");
        if (N.isNative()) { S.remindersOK = await N.askPermission(); if (S.remindersOK) N.syncReminders(S); }
        else if ("Notification" in window && Notification.permission === "default") S.remindersOK = (await Notification.requestPermission()) === "granted";
      } catch {}
      save(); next();
    };
  },
};

function pick(el, set) {
  $$(".opt", el).forEach((o) => (o.onclick = () => {
    $$(".opt", el).forEach((x) => x.classList.toggle("sel", x === o));
    set(o.dataset.v); $("[data-a=next]", el).disabled = false;
  }));
}

const FLAG = `<svg width="30" height="22" viewBox="0 0 30 22"><rect width="30" height="22" rx="3" fill="#fff" stroke="#E6E6EA"/><rect y="3" width="30" height="3" fill="#1F4FB8"/><rect y="16" width="30" height="3" fill="#1F4FB8"/>
  <path d="M15 6.6l3.2 5.5h-6.4z M15 15.4l-3.2-5.5h6.4z" fill="none" stroke="#1F4FB8" stroke-width="1.1"/></svg>`;
