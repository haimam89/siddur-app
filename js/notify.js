// Real phone notifications. In the installed Android app, reminders are handed to the
// system alarm service, so they arrive even when the app is closed (like any other app).
// In a plain browser there is no such service, so the old "while open" check is used.
import { APP_NAME } from "./data.js";

const LN = () => window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.LocalNotifications;
export const isNative = () => !!LN();

export const DAILY = [
  { id: "shacharit", label: "שחרית", t: "07:30", on: true, title: "שחרית", body: "בוקר טוב! זה הזמן לתפילת שחרית.", open: "shacharit" },
  { id: "tehillim", label: "תהילים יומי", t: "13:00", on: true, title: "תהילים יומי", body: "הפרקים של היום מחכים לך.", open: "tehillim_yomi" },
  { id: "mincha", label: "מנחה", t: "16:00", on: true, title: "מנחה", body: "כמה דקות של מנחה לפני שהיום נגמר.", open: "mincha" },
  { id: "maariv", label: "ערבית", t: "19:30", on: true, title: "ערבית", body: "הערב ירד. זמן לתפילת ערבית.", open: "maariv" },
  { id: "shema", label: "קריאת שמע על המיטה", t: "22:30", on: false, title: "קריאת שמע על המיטה", body: "לפני השינה: קריאת שמע, ולילה טוב.", open: "kriat_shema" },
];
const DAYS_AHEAD = 28; // rescheduled every time the app opens

export function remSettings(S) {
  if (!S.rem) S.rem = { on: true };
  for (const d of DAILY) if (!S.rem[d.id]) S.rem[d.id] = { on: d.on, t: d.t };
  return S.rem;
}

// No reminders on Shabbat: all of Saturday, and Friday from 15:00.
const isShabbat = (dt) => dt.getDay() === 6 || (dt.getDay() === 5 && dt.getHours() >= 15);
const at = (base, hm) => { const [h, m] = hm.split(":").map(Number); const d = new Date(base); d.setHours(h, m, 0, 0); return d; };

export async function askPermission() {
  const ln = LN(); if (!ln) return false;
  try {
    let p = await ln.checkPermissions();
    if (p.display !== "granted") p = await ln.requestPermissions();
    return p.display === "granted";
  } catch { return false; }
}

let channelMade = false;
async function ensureChannel(ln) {
  if (channelMade) return;
  await ln.createChannel({ id: "reminders", name: "תזכורות", description: "תזכורות לתפילה ולקבלות", importance: 4, visibility: 1, vibration: true });
  channelMade = true;
}
export async function syncReminders(S) {
  const ln = LN(); if (!ln) return false;
  const R = remSettings(S);
  try {
    await ensureChannel(ln);
    const pend = await ln.getPending();
    if (pend.notifications.length) await ln.cancel({ notifications: pend.notifications.map((n) => ({ id: n.id })) });
    if ((await ln.checkPermissions()).display !== "granted") return false;

    const now = Date.now(), list = [];
    const add = (id, when, title, body, open) => {
      if (when.getTime() <= now + 5000) return;
      list.push({ id, title, body, schedule: { at: when, allowWhileIdle: true }, channelId: "reminders", smallIcon: "ic_stat_notify", iconColor: "#E99A5F", extra: { open } });
    };
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (R.on) for (let d = 0; d < DAYS_AHEAD; d++) {
      const day = new Date(today); day.setDate(day.getDate() + d);
      DAILY.forEach((x, i) => {
        if (!R[x.id].on) return;
        const w = at(day, R[x.id].t); if (!isShabbat(w)) add(1000 + d * 10 + i, w, x.title, x.body, x.open);
      });
      (S.kabbalot || []).slice(0, 6).forEach((k, i) => {
        const w = at(day, k.time); if (w.getTime() >= k.end || isShabbat(w)) return;
        const n = Math.floor((w - k.start) / 86400000) + 1;
        add(5000 + d * 10 + i, w, k.text, `תזכורת לקבלה שלך · יום ${n} מתוך ${k.days}`, "kabbalot");
      });
    }
    if (S.meatTimer) add(9000, new Date(S.meatTimer.end), "אפשר לאכול חלבי", "זמן ההמתנה בין בשר לחלב הסתיים.", "home");
    for (let i = 0; i < list.length; i += 100) await ln.schedule({ notifications: list.slice(i, i + 100) });
    return true;
  } catch (e) { console.warn("reminders", e); return false; }
}

export async function testReminder() {
  const ln = LN(); if (!ln) return false;
  if (!(await askPermission())) return false;
  await ensureChannel(ln);
  await ln.schedule({ notifications: [{ id: 9999, title: APP_NAME, body: "ככה תיראה תזכורת. אפשר לסגור את האפליקציה, היא תגיע בכל זאת.", schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true }, channelId: "reminders", smallIcon: "ic_stat_notify", iconColor: "#E99A5F", extra: { open: "home" } }] });
  return true;
}

export function onNotificationTap(fn) {
  const ln = LN(); if (!ln) return;
  ln.addListener("localNotificationActionPerformed", (e) => fn(e?.notification?.extra?.open));
}
