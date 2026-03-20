import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { Session } from '@/lib/types';
import { formatDateCard } from '@/lib/format';
import { CalendarDays, ExternalLink, MessageSquare } from 'lucide-react';

export function SessionCard({ session, questionCount }: { session: Session; questionCount?: number }) {
	const isUpcoming = session.status === 'upcoming';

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
