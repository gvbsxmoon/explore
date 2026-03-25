import type { Session, Question } from "./types";

const APP_URL = "https://explore.natalelu.ads.amazon.dev";

async function sendSlack(message: string) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) return;

  await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
}

export async function notifySlackSession(session: Session) {
  const appUrl = APP_URL;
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

  const lines = [
    `:loudspeaker: *New Session Announced*`,
    "",
    `*${session.title}*`,
    `:bust_in_silhouette: *${session.speakerName}* — ${session.speakerRole}, ${session.speakerOrg}`,
    `:calendar: ${date}`,
  ];

  if (session.description) {
    lines.push(session.description);
  }

  if (session.zoomLink) {
    lines.push(`:video_camera: Zoom: ${session.zoomLink}`);
  }

  lines.push(
    "",
    `:question: Submit questions: ${sessionUrl}`,
    `:spiral_calendar_pad: Add to calendar: ${icsUrl}`
  );

  await sendSlack(lines.join("\n"));
}

export async function notifySlackQuestion(
  question: Question,
  session: Session
) {
  const appUrl = APP_URL;
  const sessionUrl = `${appUrl}/sessions/${session.sessionId}`;

  const who = [question.name];
  if (question.position) who.push(question.position);
  if (question.department) who.push(question.department);

  const lines = [
    `:memo: *New Question Submitted*`,
    "",
    `*${session.title}*`,
    `:bust_in_silhouette: ${who.join(" · ")}`,
    `:speech_balloon: "${question.question}"`,
    "",
    `View session: ${sessionUrl}`,
  ];

  await sendSlack(lines.join("\n"));
}

export async function notifySlackReminder(session: Session) {
  const appUrl = APP_URL;
  const sessionUrl = `${appUrl}/sessions/${session.sessionId}`;

  const date = new Date(session.date).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });

  const lines = [
    `:bell: *Reminder: session in 3 days!*`,
    "",
    `*${session.title}*`,
    `:bust_in_silhouette: *${session.speakerName}* — ${session.speakerRole}, ${session.speakerOrg}`,
    `:calendar: ${date}`,
  ];

  if (session.zoomLink) {
    lines.push(`:video_camera: Zoom: ${session.zoomLink}`);
  }

  lines.push(
    "",
    `:question: Submit your questions before the session: ${sessionUrl}`
  );

  await sendSlack(lines.join("\n"));
}
