import { NextRequest, NextResponse } from "next/server";
import { getSpeaker, updateSpeaker, deleteSpeaker } from "@/lib/db";
import { normalizeSpeakerStatus } from "@/lib/types";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const speaker = await getSpeaker(id);
  if (!speaker) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ...speaker, status: normalizeSpeakerStatus(speaker.status) });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  await updateSpeaker(id, body);
  const updated = await getSpeaker(id);
  return NextResponse.json(updated ? { ...updated, status: normalizeSpeakerStatus(updated.status) } : updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await deleteSpeaker(id);
  return NextResponse.json({ ok: true });
}
