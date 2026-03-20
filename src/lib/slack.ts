import type { Session } from "./types";

export async function notifySlack(session: Session, appUrl?: string) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) return;

  const date = new Date(session.date).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });

  const sessionUrl = `${appUrl}/sessions/${session.sessionId}`;
  const icsUrl = `${appUrl}/api/sessions/${session.sessionId}/ics`;

  const text = [
    `*${session.title}*`,
    `${session.speakerName} — ${session.speakerRole}, ${session.speakerOrg}`,
    `${date}`,
    "",
    `<${sessionUrl}|Submit your questions>  ·  <${icsUrl}|Add to calendar>`,
  ].join("\n");

  await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      blocks: [
        {
          type: "section",
          text: { type: "mrkdwn", text: `:loudspeaker: *New Session Announced*\n\n${text}` },
        },
      ],
    }),
  });
}
