import type { Session } from "./types";

export function generateICS(session: Session): string {
  const organizerEmail =
    process.env.NEXT_PUBLIC_ICS_ORGANIZER_EMAIL ?? "sessions@team.amazon.com";
  const organizerName =
    process.env.NEXT_PUBLIC_ICS_ORGANIZER_NAME ?? "Sessions Team";

  const start = new Date(session.date);
  const end = new Date(start.getTime() + 60 * 60 * 1000); // 1 hour

  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");

  const description = [
    session.description,
    "",
    `Speaker: ${session.speakerName} — ${session.speakerRole}, ${session.speakerOrg}`,
    session.zoomLink ? `Join: ${session.zoomLink}` : "",
  ]
    .filter(Boolean)
    .join("\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SessionTracker//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${session.title}`,
    `DESCRIPTION:${description}`,
    session.zoomLink ? `LOCATION:${session.zoomLink}` : "",
    `ORGANIZER;CN=${organizerName}:mailto:${organizerEmail}`,
    `UID:${session.sessionId}@sessiontracker`,
    `DTSTAMP:${fmt(new Date())}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
}
