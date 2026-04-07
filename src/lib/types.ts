export type SpeakerStatus =
  | "to_contact"
  | "contacted"
  | "confirmed"
  | "declined"
  | "no_response";

export type SessionStatus = "upcoming" | "completed";

export type TopicTag = "Engineering" | "Design" | "Leadership";

export const TOPIC_TAGS: TopicTag[] = ["Engineering", "Design", "Leadership"];

export const SPEAKER_STATUSES: { value: SpeakerStatus; label: string }[] = [
  { value: "to_contact", label: "To Contact" },
  { value: "contacted", label: "Contacted" },
  { value: "confirmed", label: "Confirmed" },
  { value: "declined", label: "Declined" },
  { value: "no_response", label: "No Response" },
];

const LEGACY_STATUS_MAP: Record<string, SpeakerStatus> = {
  da_contattare: "to_contact",
  contattato: "contacted",
  confermato: "confirmed",
  rifiutato: "declined",
  no_risposta: "no_response",
};

export function normalizeSpeakerStatus(status: string): SpeakerStatus {
  return LEGACY_STATUS_MAP[status] ?? (status as SpeakerStatus);
}

export interface Speaker {
  speakerId: string;
  name: string;
  role: string;
  org: string;
  isInternal: boolean;
  status: SpeakerStatus;
  contactedBy: string;
  contactDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  sessionId: string;
  title: string;
  description: string;
  speakerName: string;
  speakerRole: string;
  speakerOrg: string;
  speakerId: string;
  date: string;
  zoomLink: string;
  videoLink: string;
  slidesLink: string;
  tags: TopicTag[];
  status: SessionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  sessionId: string;
  questionId: string;
  name: string;
  department: string;
  position: string;
  question: string;
  authorHash: string;
  createdAt: string;
}

export interface QuestionWithOwnership extends Question {
  isOwner: boolean;
}
