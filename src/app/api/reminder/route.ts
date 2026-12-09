import type { NextRequest } from "next/server";

/**
 * A daily practice reminder as a calendar file. Opening this link on an
 * iPhone offers "Add to Calendar"; the event repeats every day at the chosen
 * time, with an alert. Nothing is stored on the server.
 */
export function GET(req: NextRequest) {
  const time = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(req.nextUrl.searchParams.get("time") ?? "") ?? ["", "19", "00"];
  const now = new Date();
  const d = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, "0")}${String(now.getUTCDate()).padStart(2, "0")}`;
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const url = req.nextUrl.origin;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Paws and Think//Reminder//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:paws-and-think-daily-${time[1]}${time[2]}@paws-and-think`,
    `DTSTAMP:${stamp}`,
    // Floating local time: the phone's own time zone.
    `DTSTART:${d}T${time[1]}${time[2]}00`,
    "DURATION:PT10M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:Pip says: 10 minutes of Casper practice",
    `DESCRIPTION:Open Paws and Think and do today’s task with Pip. ${url}`,
    `URL:${url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Casper practice with Pip",
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="paws-and-think-reminder.ics"',
      "Cache-Control": "no-store",
    },
  });
}
