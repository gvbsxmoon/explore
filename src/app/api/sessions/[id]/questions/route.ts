import { NextRequest, NextResponse } from "next/server";
import { listQuestions, createQuestion, getSession } from "@/lib/db";
import { notifySlackQuestion } from "@/lib/slack";
import {
  generateAuthorToken,
  hashToken,
  readAuthorToken,
  getAuthorCookieOptions,
} from "@/lib/author-token";
import { areQuestionsOpen } from "@/lib/format";
import type { QuestionWithOwnership } from "@/lib/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const questions = await listQuestions(id);
  questions.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const token = readAuthorToken(request.headers.get("cookie"));
  const callerHash = token ? hashToken(token) : null;

  const withOwnership: QuestionWithOwnership[] = questions.map((q) => ({
    ...q,
    isOwner: !!callerHash && q.authorHash === callerHash,
  }));

  return NextResponse.json(withOwnership);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  if (!body.name || !body.question) {
    return NextResponse.json(
      { error: "Name and question are required" },
      { status: 400 }
    );
  }

  const session = await getSession(id);
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  if (!areQuestionsOpen(session)) {
    return NextResponse.json(
      { error: "Questions are closed for this session" },
      { status: 403 }
    );
  }

  // Reuse existing cookie or generate a new token
  const existingToken = readAuthorToken(request.headers.get("cookie"));
  const authorToken = existingToken ?? generateAuthorToken();
  const authorHash = hashToken(authorToken);

  const question = await createQuestion({
    sessionId: id,
    name: body.name,
    department: body.department ?? "",
    position: body.position ?? "",
    question: body.question,
    authorHash,
  });

  await notifySlackQuestion(question, session).catch(() => {});

  const response = NextResponse.json(question, { status: 201 });

  // Set cookie only if it's a new token
  if (!existingToken) {
    response.headers.set(
      "Set-Cookie",
      getAuthorCookieOptions().replace("{{TOKEN}}", authorToken)
    );
  }

  return response;
}
