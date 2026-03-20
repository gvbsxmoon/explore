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
