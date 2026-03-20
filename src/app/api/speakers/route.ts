import { NextRequest, NextResponse } from "next/server";
import { listSpeakers, createSpeaker } from "@/lib/db";
import { normalizeSpeakerStatus } from "@/lib/types";

export async function GET() {
  const speakers = await listSpeakers();
  const normalized = speakers.map((s) => ({ ...s, status: normalizeSpeakerStatus(s.status) }));
  normalized.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json(normalized);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  // Check for duplicate names
  const existing = await listSpeakers();
  const duplicate = existing.find(
    (s) => s.name.toLowerCase() === body.name.toLowerCase()
  );
  if (duplicate) {
    return NextResponse.json(
      { error: `Speaker "${body.name}" already exists in pipeline`, duplicate },
      { status: 409 }
    );
  }

  const speaker = await createSpeaker({
    name: body.name,
    role: body.role ?? "",
    org: body.org ?? "",
    isInternal: body.isInternal ?? false,
    status: body.status ?? "to_contact",
    contactedBy: body.contactedBy ?? "",
    contactDate: body.contactDate ?? "",
    notes: body.notes ?? "",
  });

  return NextResponse.json(speaker, { status: 201 });
}
