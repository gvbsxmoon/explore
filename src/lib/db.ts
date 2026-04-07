import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { ulid } from "ulid";
import type { Session, Speaker, Question } from "./types";

const client = new DynamoDBClient({});
const db = DynamoDBDocumentClient.from(client);

const SESSIONS_TABLE = process.env.DYNAMODB_SESSIONS_TABLE!;
const SPEAKERS_TABLE = process.env.DYNAMODB_SPEAKERS_TABLE!;
const QUESTIONS_TABLE = process.env.DYNAMODB_QUESTIONS_TABLE!;

// ── Sessions ──────────────────────────────────────────────

export async function listSessions(): Promise<Session[]> {
  const result = await db.send(new ScanCommand({ TableName: SESSIONS_TABLE }));
  return (result.Items as Session[]) ?? [];
}

export async function getSession(sessionId: string): Promise<Session | null> {
  const result = await db.send(
    new GetCommand({ TableName: SESSIONS_TABLE, Key: { sessionId } })
  );
  return (result.Item as Session) ?? null;
}

export async function createSession(
  data: Omit<Session, "sessionId" | "createdAt" | "updatedAt">
): Promise<Session> {
  const now = new Date().toISOString();
  const session: Session = {
    ...data,
    sessionId: ulid(),
    createdAt: now,
    updatedAt: now,
  };
  await db.send(
    new PutCommand({ TableName: SESSIONS_TABLE, Item: session })
  );
  return session;
}

export async function updateSession(
  sessionId: string,
  data: Partial<Omit<Session, "sessionId" | "createdAt">>
): Promise<void> {
  const updates = { ...data, updatedAt: new Date().toISOString() };
  const keys = Object.keys(updates);
  const expression =
    "SET " + keys.map((k, i) => `#k${i} = :v${i}`).join(", ");
  const names = Object.fromEntries(keys.map((k, i) => [`#k${i}`, k]));
  const values = Object.fromEntries(
    keys.map((k, i) => [`:v${i}`, updates[k as keyof typeof updates]])
  );

  await db.send(
    new UpdateCommand({
      TableName: SESSIONS_TABLE,
      Key: { sessionId },
      UpdateExpression: expression,
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
    })
  );
}

// ── Speakers ──────────────────────────────────────────────

export async function listSpeakers(): Promise<Speaker[]> {
  const result = await db.send(new ScanCommand({ TableName: SPEAKERS_TABLE }));
  return (result.Items as Speaker[]) ?? [];
}

export async function getSpeaker(
  speakerId: string
): Promise<Speaker | null> {
  const result = await db.send(
    new GetCommand({ TableName: SPEAKERS_TABLE, Key: { speakerId } })
  );
  return (result.Item as Speaker) ?? null;
}

export async function createSpeaker(
  data: Omit<Speaker, "speakerId" | "createdAt" | "updatedAt">
): Promise<Speaker> {
  const now = new Date().toISOString();
  const speaker: Speaker = {
    ...data,
    speakerId: ulid(),
    createdAt: now,
    updatedAt: now,
  };
  await db.send(
    new PutCommand({ TableName: SPEAKERS_TABLE, Item: speaker })
  );
  return speaker;
}

export async function updateSpeaker(
  speakerId: string,
  data: Partial<Omit<Speaker, "speakerId" | "createdAt">>
): Promise<void> {
  const updates = { ...data, updatedAt: new Date().toISOString() };
  const keys = Object.keys(updates);
  const expression =
    "SET " + keys.map((k, i) => `#k${i} = :v${i}`).join(", ");
  const names = Object.fromEntries(keys.map((k, i) => [`#k${i}`, k]));
  const values = Object.fromEntries(
    keys.map((k, i) => [`:v${i}`, updates[k as keyof typeof updates]])
  );

  await db.send(
    new UpdateCommand({
      TableName: SPEAKERS_TABLE,
      Key: { speakerId },
      UpdateExpression: expression,
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
    })
  );
}

export async function deleteSpeaker(speakerId: string): Promise<void> {
  await db.send(
    new DeleteCommand({ TableName: SPEAKERS_TABLE, Key: { speakerId } })
  );
}

export async function deleteSession(sessionId: string): Promise<void> {
  await db.send(
    new DeleteCommand({ TableName: SESSIONS_TABLE, Key: { sessionId } })
  );
}

// ── Questions ─────────────────────────────────────────────

export async function listQuestions(sessionId: string): Promise<Question[]> {
  const result = await db.send(
    new QueryCommand({
      TableName: QUESTIONS_TABLE,
      KeyConditionExpression: "sessionId = :sid",
      ExpressionAttributeValues: { ":sid": sessionId },
    })
  );
  return (result.Items as Question[]) ?? [];
}

export async function getQuestion(
  sessionId: string,
  questionId: string
): Promise<Question | null> {
  const result = await db.send(
    new GetCommand({
      TableName: QUESTIONS_TABLE,
      Key: { sessionId, questionId },
    })
  );
  return (result.Item as Question) ?? null;
}

export async function createQuestion(
  data: Omit<Question, "questionId" | "createdAt">
): Promise<Question> {
  const question: Question = {
    ...data,
    questionId: ulid(),
    createdAt: new Date().toISOString(),
  };
  await db.send(
    new PutCommand({ TableName: QUESTIONS_TABLE, Item: question })
  );
  return question;
}

export async function updateQuestion(
  sessionId: string,
  questionId: string,
  data: { name: string; department: string; position: string; question: string }
): Promise<void> {
  await db.send(
    new UpdateCommand({
      TableName: QUESTIONS_TABLE,
      Key: { sessionId, questionId },
      UpdateExpression:
        "SET #n = :n, #d = :d, #p = :p, #q = :q",
      ExpressionAttributeNames: {
        "#n": "name",
        "#d": "department",
        "#p": "position",
        "#q": "question",
      },
      ExpressionAttributeValues: {
        ":n": data.name,
        ":d": data.department,
        ":p": data.position,
        ":q": data.question,
      },
    })
  );
}

export async function deleteQuestion(
  sessionId: string,
  questionId: string
): Promise<void> {
  await db.send(
    new DeleteCommand({
      TableName: QUESTIONS_TABLE,
      Key: { sessionId, questionId },
    })
  );
}
