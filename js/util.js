// Shared helpers: Hebrew numerals, dates, storage, DOM.
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const icon = (name, cls = "") => `<span class="ms ${cls}">${name}</span>`;

/* ---------- Hebrew numerals (gematria) ---------- */
const ONES = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"];
const TENS = ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"];
const HUNDREDS = ["", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק"];
// 21 -> כ"א ; 10 -> י' ; withMarks=false -> כא
export function heNum(n, withMarks = true) {
  n = Math.floor(n);
  if (n <= 0) return "";
  let s = HUNDREDS[Math.floor((n % 1000) / 100)];
  let r = n % 100;
  if (r === 15) s += "טו";
  else if (r === 16) s += "טז";
  else s += TENS[Math.floor(r / 10)] + ONES[r % 10];
  if (!withMarks) return s;
  if (s.length === 1) return s + "'";
  return s.slice(0, -1) + "\u201D" + s.slice(-1);
}
export const heYear = (y) => heNum(y % 1000);

/* ---------- Dates ---------- */
const HE_WEEKDAY = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
const HE_DAY_LETTER = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
export function hebrewParts(d = new Date()) {
  const parts = new Intl.DateTimeFormat("he-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric" }).formatToParts(d);
  const get = (t) => (parts.find((p) => p.type === t) || {}).value;
  return { day: +get("day"), month: get("month"), year: +get("year") };
}
// "יום ראשון, 20 בדצמבר · י' בטבת תשפ"ז"
export function dateLine(d = new Date()) {
  const g = new Intl.DateTimeFormat("he", { day: "numeric", month: "long" }).format(d);
  const h = hebrewParts(d);
  return `יום ${HE_WEEKDAY[d.getDay()]}, ${g} · ${heNum(h.day)} ב${h.month} ${heYear(h.year)}`;
}
export const dayLetter = (d) => HE_DAY_LETTER[d.getDay()];
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const isShabbat = (d = new Date()) => d.getDay() === 6;

/* ---------- Tehillim ---------- */
// Traditional monthly cycle by day of the Hebrew month: [from, to] (119 split into two days)
export const TEHILLIM_MONTH = [null,
  [1, 9], [10, 17], [18, 22], [23, 28], [29, 34], [35, 38], [39, 43], [44, 48], [49, 54], [55, 59],
  [60, 65], [66, 68], [69, 71], [72, 76], [77, 78], [79, 82], [83, 87], [88, 89], [90, 96], [97, 103],
  [104, 105], [106, 107], [108, 112], [113, 118], ["119a"], ["119b"], [120, 134], [135, 139], [140, 144], [145, 150]];
export function tehillimToday(d = new Date()) {
  let day = hebrewParts(d).day;
  const r = TEHILLIM_MONTH[day];
  if (r[0] === "119a") return { label: "קי\u201Dט א-צ\u201Dו", refs: ["Psalms.119.1-96"] };
  if (r[0] === "119b") return { label: "קי\u201Dט צ\u201Dז-קע\u201Dו", refs: ["Psalms.119.97-176"] };
  const refs = []; for (let c = r[0]; c <= r[1]; c++) refs.push(`Psalms.${c}`);
  return { label: `${heNum(r[0])} - ${heNum(r[1])}`, refs, from: r[0], to: r[1] };
}
// Psalm 119: 8 verses per letter
const ALEPH_BET = "אבגדהוזחטיכלמנסעפצקרשת";
const FINALS = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
export function nameLetters(name) {
  return [...String(name || "").replace(/[^\u05D0-\u05EA]/g, "")].map((c) => FINALS[c] || c);
}
export function verses119ForLetter(letter) {
  const i = ALEPH_BET.indexOf(FINALS[letter] || letter);
  if (i < 0) return null;
  return { from: i * 8 + 1, to: i * 8 + 8 };
}
export function nameVersesLabel(name) {
  const L = nameLetters(name);
  if (!L.length) return "";
  return L.map((l) => { const v = verses119ForLetter(l); return `${heNum(v.from)}-${heNum(v.to, true)}`; }).join(", ");
}

/* ---------- Storage ---------- */
const KEY = "neshama_state_v1";
const DEFAULT = {
  onboarded: false, gender: null, nusach: null, age: 20, name: "", freq: null, meaning: null, level: null,
  remindersOK: null, hand: "right", fontScale: 1, done: {}, streak: { count: 0, last: null },
  kabbalot: [], meatTimer: null, highlights: [], chat: [], geminiKey: "", seenAiNote: false,
};
export function loadState() {
  try { return Object.assign(structuredClone(DEFAULT), JSON.parse(localStorage.getItem(KEY) || "{}")); }
  catch { return structuredClone(DEFAULT); }
}
export function saveState(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }

/* ---------- Toast ---------- */
export function toast(msg) {
  let el = document.getElementById("toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 1800);
}
