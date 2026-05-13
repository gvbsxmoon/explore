'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Session } from '@/lib/types';
import { formatDateCard, formatDateLong } from '@/lib/format';
import { CalendarDays, ExternalLink, MessageSquare, Download } from 'lucide-react';

export function SessionCard({ session, questionCount, variant = 'default' }: { session: Session; questionCount?: number; variant?: 'default' | 'hero' }) {
	const isUpcoming = session.status === 'upcoming';

	if (variant === 'hero') {
		return <HeroSessionCard session={session} />;
	}

	return (
		<Link href={`/sessions/${session.sessionId}`}>
			<Card className='group p-4 hover:border-primary/30 transition-colors cursor-pointer gap-2'>
				<h3 className='text-base font-semibold leading-tight group-hover:text-primary transition-colors'>{session.title}</h3>

				<p className='text-sm text-muted-foreground'>
					{session.speakerName}
					{session.speakerRole && ` — ${session.speakerRole}`}
					{session.speakerOrg && `, ${session.speakerOrg}`}
				</p>

				<div className='flex items-center gap-2 flex-wrap mt-4'>
					{session.tags.map(tag => (
						<Badge key={tag} variant='outline' className='text-xs font-medium border-primary/40 text-primary'>
							{tag}
						</Badge>
					))}
				</div>

				<div className='flex items-center justify-between'>
					<span className='text-xs text-muted-foreground flex items-center gap-1.5 border border-dashed border-border rounded-md px-2 py-1'>
						<CalendarDays className='h-3 w-3' />
						{formatDateCard(session.date)}
					</span>

					<div className='flex items-center gap-3'>
						{isUpcoming && (
							<span className='text-xs text-muted-foreground flex items-center gap-1'>
								<MessageSquare className='h-3 w-3' />
								Ask a question
							</span>
						)}
						{!isUpcoming && session.videoLink && (
							<span className='text-xs text-muted-foreground flex items-center gap-1'>
								<ExternalLink className='h-3 w-3' />
								Recording
							</span>
						)}
						{!isUpcoming && questionCount !== undefined && questionCount > 0 && (
							<span className='text-xs text-muted-foreground flex items-center gap-1'>
								<MessageSquare className='h-3 w-3' />
								{questionCount}
							</span>
						)}
					</div>
				</div>
			</Card>
		</Link>
	);
}

function HeroSessionCard({ session }: { session: Session }) {
	const router = useRouter();
	const stop = (e: React.MouseEvent) => e.stopPropagation();

	return (
		<Card
			onClick={() => router.push(`/sessions/${session.sessionId}`)}
			className='group relative overflow-hidden p-6 cursor-pointer border-primary/30 hover:border-primary/60 transition-colors gap-3 bg-gradient-to-br from-primary/5 via-background to-background'>
			<div className='flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-primary'>
				<span className='inline-block h-1.5 w-1.5 rounded-full bg-primary animate-pulse' />
				Next up · {formatDateLong(session.date)}
			</div>

			<h2 className='text-2xl font-bold leading-tight group-hover:text-primary transition-colors'>{session.title}</h2>

			<p className='text-sm text-muted-foreground'>
				{session.speakerName}
				{session.speakerRole && ` — ${session.speakerRole}`}
				{session.speakerOrg && `, ${session.speakerOrg}`}
			</p>

			{session.description && <p className='text-sm text-foreground/80 leading-relaxed line-clamp-2'>{session.description}</p>}

			<div className='flex items-center gap-2 flex-wrap mt-1'>
				{session.tags.map(tag => (
					<Badge key={tag} variant='outline' className='text-xs font-medium border-primary/40 text-primary'>
						{tag}
					</Badge>
				))}
			</div>

			<div className='flex items-center gap-2 flex-wrap mt-2' onClick={stop}>
				{session.zoomLink && (
					<a href={session.zoomLink} target='_blank' rel='noopener noreferrer'>
						<Button size='sm' className='text-xs gap-1.5'>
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
			</div>
		</Card>
	);
}
