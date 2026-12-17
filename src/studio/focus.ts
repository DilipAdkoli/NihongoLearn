import { dayKey } from "./insights.ts";
export type Focus = {
  phase: "study" | "break";
  minutes: number;
  until: number;
  remaining: number;
};
export function newFocus(
  phase: Focus["phase"],
  minutes: number,
  now: number,
): Focus {
  return {
    phase,
    minutes,
    until: now + minutes * 60000,
    remaining: minutes * 60000,
  };
}
export function remaining(session: Focus, now: number) {
  return Math.max(0, session.until ? session.until - now : session.remaining);
}
export function togglePause(session: Focus, now: number): Focus {
  const left = remaining(session, now);
  return { ...session, until: session.until ? 0 : now + left, remaining: left };
}
export function clock(ms: number) {
  const s = Math.ceil(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
export function calendar(
  date: Date,
  time: string,
  minutes: number,
  weekdays: boolean,
) {
  if (
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    ![5, 10, 15, 20, 25, 30, 45, 60].includes(minutes)
  )
    throw Error("Choose a time and duration.");
  const [hours, mins] = time.split(":").map(Number);
  const start = new Date(date);
  start.setHours(hours, mins, 0, 0);
  if (start <= date) start.setDate(start.getDate() + 1);
  while (weekdays && [0, 6].includes(start.getDay()))
    start.setDate(start.getDate() + 1);
  const stamp = date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const local =
    dayKey(start).replaceAll("-", "") + "T" + time.replace(":", "") + "00";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NihongoLearn//Study Planner//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:" + stamp + "-" + local + "@nihongolearn.local",
    "DTSTAMP:" + stamp,
    "DTSTART:" + local,
    "DURATION:PT" + minutes + "M",
    "SUMMARY:Japanese practice",
    "DESCRIPTION:Open NihongoLearn and follow your daily study plan.",
    weekdays ? "RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR" : "RRULE:FREQ=DAILY",
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Time for Japanese practice",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
