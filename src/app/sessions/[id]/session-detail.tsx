'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { QuestionForm, QuestionList } from '@/components/home';
import type { Session, QuestionWithOwnership } from '@/lib/types';
import { formatDateLong, areQuestionsOpen } from '@/lib/format';
import { CalendarDays, Download, ExternalLink, ArrowLeft, Lock } from 'lucide-react';
import Link from 'next/link';

export function SessionDetail({ session, initialQuestions }: { session: Session; initialQuestions: QuestionWithOwnership[] }) {
	const [questions, setQuestions] = useState(initialQuestions);
	const isUpcoming = session.status === 'upcoming';
	const questionsOpen = areQuestionsOpen(session);

	const loadQuestions = () => {
		fetch(`/api/sessions/${session.sessionId}/questions`)
			.then(r => r.json())
			.then(setQuestions);
	};

	return (
		<div className='space-y-8'>
			<Link href='/sessions' className='inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors'>
				<ArrowLeft className='h-3 w-3' />
				Back to sessions
			</Link>

			<div className='space-y-4'>
				<div className='flex items-center gap-2 flex-wrap'>
					{session.tags.map(tag => (
						<Badge key={tag} variant='outline' className='text-xs font-medium border-primary/40 text-primary'>
							{tag}
						</Badge>
					))}
					<Badge variant={isUpcoming ? 'default' : 'secondary'} className='text-xs'>
						{isUpcoming ? 'Upcoming' : 'Completed'}
					</Badge>
				</div>

				<h1 className='text-xl font-bold'>{session.title}</h1>

				<p className='text-sm text-muted-foreground'>
					{session.speakerName}
					{session.speakerRole && ` — ${session.speakerRole}`}
					{session.speakerOrg && `, ${session.speakerOrg}`}
				</p>

				<div className='flex items-center gap-3 flex-wrap'>
					<span className='text-xs text-muted-foreground flex items-center gap-1.5 border border-dashed border-border rounded-md px-2.5 py-1.5'>
						<CalendarDays className='h-3 w-3' />
						{formatDateLong(session.date)}
					</span>

					{isUpcoming && (
						<>
							{session.zoomLink && (
								<a href={session.zoomLink} target='_blank' rel='noopener noreferrer'>
									<Button variant='outline' size='sm' className='text-xs gap-1.5'>
										<ExternalLink className='h-3 w-3' />
										Join Zoom
									</Button>
								</a>
							)}
							<a href={`/api/sessions/${session.sessionId}/ics`}>
								<Button variant='outline' size='sm' className='text-xs gap-1.5'>
									<Download className='h-3 w-3' />
									Add to Calendar
								</Button>
							</a>
						</>
					)}

					{!isUpcoming && session.videoLink && (
						<a href={session.videoLink} target='_blank' rel='noopener noreferrer'>
							<Button variant='outline' size='sm' className='text-xs gap-1.5'>
								<ExternalLink className='h-3 w-3' />
								Watch Recording
							</Button>
						</a>
					)}

					{!isUpcoming && session.slidesLink && (
						<a href={session.slidesLink} target='_blank' rel='noopener noreferrer'>
							<Button variant='outline' size='sm' className='text-xs gap-1.5'>
								<ExternalLink className='h-3 w-3' />
								View Slides
							</Button>
						</a>
					)}
				</div>

				{session.description && <p className='text-sm text-foreground/80 leading-relaxed'>{session.description}</p>}
			</div>

			<Separator />

			<div className='space-y-4'>
				<h2 className='text-sm font-semibold uppercase tracking-wide text-muted-foreground'>Questions ({questions.length})</h2>

				{questionsOpen ? (
					<QuestionForm sessionId={session.sessionId} onSubmitted={loadQuestions} />
				) : (
					isUpcoming && (
						<div className='flex items-start gap-2 rounded-md border border-dashed border-border bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground'>
							<Lock className='h-3.5 w-3.5 mt-0.5 shrink-0' />
							<span>Question submissions are closed — the session starts in less than 6 hours.</span>
						</div>
					)
				)}

				<QuestionList questions={questions} sessionId={session.sessionId} onMutated={loadQuestions} canMutate={questionsOpen} />
			</div>
		</div>
	);
}
