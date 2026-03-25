import { NextRequest, NextResponse } from "next/server";
import { listSessions } from "@/lib/db";
import { notifySlackReminder } from "@/lib/slack";

export async function GET(request: NextRequest) {
  const secret = request.headers.get("authorization");
  if (secret !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sessions = await listSessions();
  const now = new Date();
  const threeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const threeDaysStart = new Date(threeDays);
  threeDaysStart.setHours(0, 0, 0, 0);
  const threeDaysEnd = new Date(threeDays);
  threeDaysEnd.setHours(23, 59, 59, 999);

  const upcoming = sessions.filter((s) => {
    if (s.status !== "upcoming") return false;
    const sessionDate = new Date(s.date);
    return sessionDate >= threeDaysStart && sessionDate <= threeDaysEnd;
  });

  for (const session of upcoming) {
    await notifySlackReminder(session).catch(() => {});
  }

  return NextResponse.json({ reminded: upcoming.length });
}
