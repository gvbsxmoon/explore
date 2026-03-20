import { getSession, listQuestions } from '@/lib/db';
import { notFound } from 'next/navigation';
import { SessionDetail } from './session-detail';

export const dynamic = 'force-dynamic';

export default async function SessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;

	const [session, questions] = await Promise.all([getSession(id), listQuestions(id)]);

	if (!session) notFound();

	const resolvedStatus = session.date < new Date().toISOString() && session.status === 'upcoming' ? 'completed' : session.status;
	const sortedQuestions = questions.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

	return <SessionDetail session={{ ...session, status: resolvedStatus }} initialQuestions={sortedQuestions} />;
}
