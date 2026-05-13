import { NextRequest, NextResponse } from "next/server";
import { getQuestion, updateQuestion, deleteQuestion, getSession } from "@/lib/db";
import { readAuthorToken, hashToken } from "@/lib/author-token";
import { areQuestionsOpen } from "@/lib/format";

type Params = { params: Promise<{ id: string; qid: string }> };

function verifyOwnership(
  cookieHeader: string | null,
  authorHash: string
): boolean {
  const token = readAuthorToken(cookieHeader);
  if (!token) return false;
  return hashToken(token) === authorHash;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id, qid } = await params;
  const question = await getQuestion(id, qid);

  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  const session = await getSession(id);
  if (!session || !areQuestionsOpen(session)) {
    return NextResponse.json(
      { error: "Questions are closed for this session" },
      { status: 403 }
    );
  }

  if (!verifyOwnership(request.headers.get("cookie"), question.authorHash)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();

  if (!body.name || !body.department || !body.position || !body.question) {
    return NextResponse.json(
      { error: "Name, department, position and question are required" },
      { status: 400 }
    );
  }

  const updates = {
    name: body.name,
    department: body.department,
    position: body.position,
    question: body.question,
  };

  await updateQuestion(id, qid, updates);
  return NextResponse.json({ ...question, ...updates });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id, qid } = await params;
  const question = await getQuestion(id, qid);

  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  const session = await getSession(id);
  if (!session || !areQuestionsOpen(session)) {
    return NextResponse.json(
      { error: "Questions are closed for this session" },
      { status: 403 }
    );
  }

  if (!verifyOwnership(_request.headers.get("cookie"), question.authorHash)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await deleteQuestion(id, qid);
  return NextResponse.json({ success: true });
}
