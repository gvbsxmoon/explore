import { NextRequest, NextResponse } from "next/server";
import { listSessions, createSession, deleteSpeaker } from "@/lib/db";
import { notifySlack } from "@/lib/slack";

export async function GET() {
  const sessions = await listSessions();
  const now = new Date().toISOString();

  const withStatus = sessions.map((s) => ({
    ...s,
    status: s.date < now && s.status === "upcoming" ? "completed" : s.status,
  }));

  withStatus.sort((a, b) => b.date.localeCompare(a.date));
  return NextResponse.json(withStatus);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const session = await createSession({
    title: body.title,
    description: body.description ?? "",
    speakerName: body.speakerName,
    speakerRole: body.speakerRole ?? "",
    speakerOrg: body.speakerOrg ?? "",
    speakerId: body.speakerId ?? "",
    date: body.date,
    zoomLink: body.zoomLink ?? "",
    videoLink: body.videoLink ?? "",
    slidesLink: body.slidesLink ?? "",
    tags: body.tags ?? [],
    status: body.status ?? "upcoming",
  });

  // Remove speaker from pipeline once scheduled
  if (body.speakerId) {
    await deleteSpeaker(body.speakerId).catch(() => {});
  }

  if (session.status === "upcoming") {
    const host = request.headers.get("host") ?? "";
    const appUrl = host ? `https://${host}` : "";
    await notifySlack(session, appUrl).catch(() => {});
  }

  return NextResponse.json(session, { status: 201 });
}
