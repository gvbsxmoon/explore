import { getSession, listQuestions } from '@/lib/db';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { SessionDetail } from './session-detail';
import { readAuthorToken, hashToken } from '@/lib/author-token';
import type { QuestionWithOwnership } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function SessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;

	const [session, questions, hdrs] = await Promise.all([getSession(id), listQuestions(id), headers()]);

	if (!session) notFound();

	const token = readAuthorToken(hdrs.get('cookie'));
	const callerHash = token ? hashToken(token) : null;

	const resolvedStatus = session.date < new Date().toISOString() && session.status === 'upcoming' ? 'completed' : session.status;
	const sortedQuestions: QuestionWithOwnership[] = questions
		.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
		.map((q) => ({ ...q, isOwner: !!callerHash && q.authorHash === callerHash }));

	return <SessionDetail session={{ ...session, status: resolvedStatus }} initialQuestions={sortedQuestions} />;
}
