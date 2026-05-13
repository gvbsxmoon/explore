export function formatDateShort(d: string | undefined) {
	if (!d) return null;
	return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

export function formatDateTime(iso: string) {
	return new Date(iso).toLocaleDateString('en-GB', {
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	});
}

export function formatDateLong(iso: string) {
	return new Date(iso).toLocaleDateString('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	});
}

export function formatDateCard(iso: string) {
	return new Date(iso).toLocaleDateString('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	});
}

/** Auto-complete sessions whose date has passed */
export function withResolvedStatus<T extends { date: string; status: string }>(sessions: T[]): T[] {
	const now = new Date().toISOString();
	return sessions.map(s => ({
		...s,
		status: s.date < now && s.status === 'upcoming' ? 'completed' : s.status,
	}));
}

export const QUESTION_CUTOFF_MS = 6 * 60 * 60 * 1000;

export function questionsCloseAt(session: { date: string }) {
	return new Date(new Date(session.date).getTime() - QUESTION_CUTOFF_MS);
}

export function areQuestionsOpen(session: { date: string; status: string }) {
	if (session.status !== 'upcoming') return false;
	return Date.now() < questionsCloseAt(session).getTime();
}
