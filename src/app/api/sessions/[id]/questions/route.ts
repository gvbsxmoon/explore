import { NextRequest, NextResponse } from "next/server";
import { listQuestions, createQuestion, getSession } from "@/lib/db";
import { notifySlackQuestion } from "@/lib/slack";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const questions = await listQuestions(id);
  questions.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json(questions);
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

  const question = await createQuestion({
    sessionId: id,
    name: body.name,
    department: body.department ?? "",
    position: body.position ?? "",
    question: body.question,
  });

  const session = await getSession(id);
  if (session) {
    await notifySlackQuestion(question, session).catch(() => {});
  }

  return NextResponse.json(question, { status: 201 });
}
