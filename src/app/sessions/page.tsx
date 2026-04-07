import { listSessions } from '@/lib/db';
import { withResolvedStatus } from '@/lib/format';
import { SessionsBrowser } from './sessions-browser';

export const dynamic = 'force-dynamic';

export default async function SessionsPage() {
	console.log(process.env.NODE_ENV);

	const raw = await listSessions();
	const sessions = withResolvedStatus(raw).sort((a, b) => b.date.localeCompare(a.date));
	return <SessionsBrowser sessions={sessions} />;
}
