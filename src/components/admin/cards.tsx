'use client';

import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trash2, CalendarPlus, Video, Presentation } from 'lucide-react';
import type { Speaker, Session } from '@/lib/types';
import type { DragEvent } from 'react';
import { cn } from '@/lib/utils';
import { formatDate, formatDateTime } from './types';

const exitTransition = { opacity: 0, scale: 0.95, transition: { duration: 0.15 } };

export function SpeakerCard({
	speaker,
	onClick,
	onDelete,
	onSchedule,
	onDragStart,
	isMoving,
	canDrag,
}: {
	speaker: Speaker;
	onClick: () => void;
	onDelete: () => void;
	onSchedule?: () => void;
	onDragStart: (e: DragEvent) => void;
	isMoving?: boolean;
	canDrag?: boolean;
}) {
	return (
		<motion.div
			layout
			initial={{ opacity: 0, y: 8 }}
			animate={{ opacity: isMoving ? 0.5 : 1, y: 0 }}
			exit={exitTransition}
			transition={{ duration: 0.2 }}>
			<div
				draggable={canDrag}
				onDragStart={canDrag ? onDragStart : undefined}
				onClick={onClick}
				className={cn(
					'group cursor-pointer rounded-lg border border-border/60 bg-card p-3 space-y-2 hover:border-border transition-colors active:opacity-80',
					isMoving && 'pointer-events-none',
				)}>
				<div className='flex items-start justify-between gap-2'>
					<div className='min-w-0 flex-1'>
						<p className='text-sm font-medium truncate'>{speaker.name}</p>
						{(speaker.role || speaker.org) && (
							<p className='text-xs text-muted-foreground truncate'>{[speaker.role, speaker.org].filter(Boolean).join(' · ')}</p>
						)}
					</div>
					<div className='flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity'>
						{speaker.status === 'confirmed' && onSchedule && (
							<Button
								variant='ghost'
								size='icon'
								className='h-6 w-6'
								onClick={e => {
									e.stopPropagation();
									onSchedule();
								}}
								title='Schedule Session'>
								<CalendarPlus className='h-3 w-3 text-primary' />
							</Button>
						)}
						<Button
							variant='ghost'
							size='icon'
							className='h-6 w-6'
							onClick={e => {
								e.stopPropagation();
								onDelete();
							}}>
							<Trash2 className='h-3 w-3 text-destructive' />
						</Button>
					</div>
				</div>
				<Badge variant='outline' className='text-[10px] px-1.5 py-0'>
					{speaker.isInternal ? 'Internal' : 'External'}
				</Badge>
				<div className='flex flex-col'>
					{speaker.contactedBy && formatDate(speaker.contactDate) && (
						<p className='text-[10px] text-muted-foreground'>
							Reached out by {speaker.contactedBy}, <span>{formatDate(speaker.contactDate)}</span>
						</p>
					)}
					{speaker.notes && <p className='text-[10px] text-muted-foreground'>{speaker.notes}</p>}
				</div>
			</div>
		</motion.div>
	);
}

export function SessionCard({ session, onClick, onDelete }: { session: Session; onClick: () => void; onDelete: () => void }) {
	return (
		<motion.div
			layout
			initial={{ opacity: 0, y: 8 }}
			animate={{ opacity: 1, y: 0 }}
			exit={exitTransition}
			transition={{ duration: 0.2 }}
			onClick={onClick}
			className='group cursor-pointer rounded-lg border border-primary/20 bg-card p-3 space-y-4 hover:border-primary/40 transition-colors active:opacity-80'>
			<div className='flex items-start justify-between gap-2'>
				<div className='min-w-0 flex-1'>
					<p className='text-xs text-muted-foreground truncate'>{session.speakerName}</p>
					<p className='text-sm font-medium truncate'>{session.title}</p>
				</div>
				<Button
					variant='ghost'
					size='icon'
					className='h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity'
					onClick={e => {
						e.stopPropagation();
						onDelete();
					}}>
					<Trash2 className='h-3 w-3 text-destructive' />
				</Button>
			</div>

			<div className='flex flex-col gap-1'>
				<span className='text-[10px] text-muted-foreground'>{formatDateTime(session.date)}</span>
				{(session.videoLink || session.slidesLink) && (
					<div className='flex items-center gap-2'>
						{session.videoLink && <Video className='h-3 w-3 text-muted-foreground' />}
						{session.slidesLink && <Presentation className='h-3 w-3 text-muted-foreground' />}
					</div>
				)}
			</div>

			{session.description && <p className='text-[12px] text-muted-foreground/80 line-clamp-2 leading-relaxed'>{session.description}</p>}
		</motion.div>
	);
}
