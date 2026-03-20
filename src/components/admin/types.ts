import type { SpeakerStatus, TopicTag } from '@/lib/types';

// Re-export shared utilities used by sibling files
export { formatDateShort as formatDate, formatDateTime } from '@/lib/format';
export { useIsDesktop } from '@/lib/hooks';

// --- Column types ---

export type PipelineColumn =
	| { type: 'speaker'; status: SpeakerStatus; label: string }
	| { type: 'session'; status: 'scheduled' | 'completed'; label: string };

export const SPEAKER_COLUMNS: PipelineColumn[] = [
	{ type: 'speaker', status: 'to_contact', label: 'To Contact' },
	{ type: 'speaker', status: 'contacted', label: 'Contacted' },
	{ type: 'speaker', status: 'confirmed', label: 'Confirmed' },
	{ type: 'speaker', status: 'declined', label: 'Declined' },
	{ type: 'speaker', status: 'no_response', label: 'No Response' },
];

export const SESSION_COLUMNS: PipelineColumn[] = [
	{ type: 'session', status: 'scheduled', label: 'Scheduled' },
	{ type: 'session', status: 'completed', label: 'Completed' },
];

export const ALL_COLUMNS: PipelineColumn[] = [...SPEAKER_COLUMNS, ...SESSION_COLUMNS];

// --- Form types ---

export interface SpeakerCreateForm {
	firstName: string;
	lastName: string;
	role: string;
	org: string;
	isInternal: boolean;
	contactedBy: string;
	contactDate: string;
	notes: string;
}

export const emptySpeakerForm: SpeakerCreateForm = {
	firstName: '',
	lastName: '',
	role: '',
	org: '',
	isInternal: false,
	contactedBy: '',
	contactDate: '',
	notes: '',
};

export interface SpeakerEditForm {
	name: string;
	role: string;
	org: string;
	isInternal: boolean;
	contactedBy: string;
	contactDate: string;
	notes: string;
	status: SpeakerStatus;
}

export interface SessionCreateForm {
	description: string;
	speakerId: string;
	date: string;
	zoomLink: string;
	tags: TopicTag[];
}

export const emptySessionForm: SessionCreateForm = {
	description: '',
	speakerId: '',
	date: '',
	zoomLink: '',
	tags: [],
};

export interface SessionEditForm {
	description: string;
	date: string;
	zoomLink: string;
	tags: TopicTag[];
	videoLink: string;
	slidesLink: string;
	status: string;
}

// --- Validation ---

const ALIAS_REGEX = /^[a-z]+@$/;

export function validateAlias(value: string): string | null {
	if (!value) return null;
	if (!ALIAS_REGEX.test(value)) return 'Format: alias@ (lowercase letters followed by @)';
	return null;
}
