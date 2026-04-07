'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Speaker, SpeakerStatus, Session, Question } from '@/lib/types';
import {
	useIsDesktop,
	validateAlias,
	type PipelineColumn,
	SPEAKER_COLUMNS,
	SESSION_COLUMNS,
	ALL_COLUMNS,
	type SpeakerCreateForm,
	emptySpeakerForm,
	type SpeakerEditForm,
	type SessionCreateForm,
	emptySessionForm,
	type SessionEditForm,
} from './types';
import { ColumnHeader, ScrollColumn, ConfirmDeleteDialog } from './ui';
import { SpeakerCard, SessionCard } from './cards';
import { SpeakerCreateDialog, SpeakerEditDialog, SessionCreateDialog, SessionEditDialog } from './dialogs';

export function Pipeline({ speakers, sessions, onRefresh }: { speakers: Speaker[]; sessions: Session[]; onRefresh: () => void }) {
	const isDesktop = useIsDesktop();

	// Speaker state
	const [createOpen, setCreateOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [deleteOpen, setDeleteOpen] = useState(false);
	const [deletingSpeaker, setDeletingSpeaker] = useState<Speaker | null>(null);
	const [deleting, setDeleting] = useState(false);
	const [editingSpeaker, setEditingSpeaker] = useState<Speaker | null>(null);
	const [speakerForm, setSpeakerForm] = useState<SpeakerCreateForm>(emptySpeakerForm);
	const [speakerEditForm, setSpeakerEditForm] = useState<SpeakerEditForm>({
		name: '',
		role: '',
		org: '',
		isInternal: false,
		contactedBy: '',
		contactDate: '',
		notes: '',
		status: 'to_contact',
	});
	const [speakerError, setSpeakerError] = useState('');
	const [movingSpeakerId, setMovingSpeakerId] = useState<string | null>(null);

	// Session state
	const [sessionCreateOpen, setSessionCreateOpen] = useState(false);
	const [sessionEditOpen, setSessionEditOpen] = useState(false);
	const [editingSession, setEditingSession] = useState<Session | null>(null);
	const [sessionForm, setSessionForm] = useState<SessionCreateForm>(emptySessionForm);
	const [sessionEditForm, setSessionEditForm] = useState<SessionEditForm>({
		description: '',
		date: '',
		zoomLink: '',
		tags: [],
		videoLink: '',
		slidesLink: '',
		status: 'upcoming',
	});
	const [sessionDeleteOpen, setSessionDeleteOpen] = useState(false);
	const [deletingSession, setDeletingSession] = useState<Session | null>(null);
	const [deletingSessionLoading, setDeletingSessionLoading] = useState(false);
	const [editSessionQuestions, setEditSessionQuestions] = useState<Question[]>([]);
	const [loadingQuestions, setLoadingQuestions] = useState(false);

	// Mobile
	const [mobileColIndex, setMobileColIndex] = useState(0);

	const confirmedSpeakers = speakers.filter(s => s.status === 'confirmed');
	const selectedSpeaker = speakers.find(s => s.speakerId === sessionForm.speakerId);
	const sessionTitle = selectedSpeaker ? `/explore - ${selectedSpeaker.name}` : '';

	// --- Speaker handlers ---

	const handleSpeakerCreate = async (e: React.FormEvent) => {
		e.preventDefault();
		if (speakerForm.contactedBy && validateAlias(speakerForm.contactedBy)) return;
		setSpeakerError('');
		const { firstName, lastName, ...rest } = speakerForm;
		const res = await fetch('/api/speakers', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...rest, name: `${firstName} ${lastName}`.trim() }),
		});
		if (res.status === 409) {
			const data = await res.json();
			setSpeakerError(data.error);
			return;
		}
		setSpeakerForm(emptySpeakerForm);
		setCreateOpen(false);
		onRefresh();
	};

	const openSpeakerEdit = (speaker: Speaker) => {
		setEditingSpeaker(speaker);
		setSpeakerEditForm({
			name: speaker.name,
			role: speaker.role,
			org: speaker.org,
			isInternal: speaker.isInternal,
			contactedBy: speaker.contactedBy,
			contactDate: speaker.contactDate ?? '',
			notes: speaker.notes,
			status: speaker.status,
		});
		setEditOpen(true);
	};

	const handleSpeakerEdit = async (e: React.FormEvent) => {
		e.preventDefault();
		if ((speakerEditForm.contactedBy && validateAlias(speakerEditForm.contactedBy)) || !editingSpeaker) return;
		await fetch(`/api/speakers/${editingSpeaker.speakerId}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(speakerEditForm),
		});
		setEditOpen(false);
		setEditingSpeaker(null);
		onRefresh();
	};

	const handleSpeakerStatusChange = async (speakerId: string, status: SpeakerStatus) => {
		setMovingSpeakerId(speakerId);
		await fetch(`/api/speakers/${speakerId}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ status }),
		});
		setMovingSpeakerId(null);
		onRefresh();
	};

	const handleSpeakerDelete = async () => {
		if (!deletingSpeaker) return;
		setDeleting(true);
		await fetch(`/api/speakers/${deletingSpeaker.speakerId}`, { method: 'DELETE' });
		setDeleting(false);
		setDeleteOpen(false);
		setDeletingSpeaker(null);
		onRefresh();
	};

	// --- Session handlers ---

	const openSchedule = (speaker: Speaker) => {
		setSessionForm({ ...emptySessionForm, speakerId: speaker.speakerId });
		setSessionCreateOpen(true);
	};

	const handleSessionCreate = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!selectedSpeaker) return;
		await fetch('/api/sessions', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				...sessionForm,
				title: sessionTitle,
				speakerName: selectedSpeaker.name,
				speakerRole: selectedSpeaker.role,
				speakerOrg: selectedSpeaker.org,
				status: 'upcoming',
			}),
		});
		setSessionForm(emptySessionForm);
		setSessionCreateOpen(false);
		onRefresh();
	};

	const openSessionEdit = (session: Session) => {
		setEditingSession(session);
		setSessionEditForm({
			description: session.description,
			date: session.date,
			zoomLink: session.zoomLink,
			tags: session.tags,
			videoLink: session.videoLink,
			slidesLink: session.slidesLink,
			status: session.status,
		});
		setEditSessionQuestions([]);
		setLoadingQuestions(false);
		if (session.status === 'upcoming') {
			setLoadingQuestions(true);
			fetch(`/api/sessions/${session.sessionId}/questions`)
				.then(r => r.json())
				.then((qs: Question[]) => setEditSessionQuestions(qs))
				.finally(() => setLoadingQuestions(false));
		}
		setSessionEditOpen(true);
	};

	const handleExportQuestions = () => {
		if (!editingSession || editSessionQuestions.length === 0) return;
		const lines = [
			`# Questions — ${editingSession.title}`,
			'',
			...editSessionQuestions.map((q, i) => {
				const who = [q.name, q.position, q.department].filter(Boolean).join(' · ');
				return `${i + 1}. **${q.question}**\n   _${who}_`;
			}),
		];
		const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `questions-${editingSession.title.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}.md`;
		a.click();
		URL.revokeObjectURL(url);
	};

	const handleSessionEdit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!editingSession) return;
		await fetch(`/api/sessions/${editingSession.sessionId}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(sessionEditForm),
		});
		setSessionEditOpen(false);
		setEditingSession(null);
		onRefresh();
	};

	const handleSessionDelete = async () => {
		if (!deletingSession) return;
		setDeletingSessionLoading(true);
		await fetch(`/api/sessions/${deletingSession.sessionId}`, { method: 'DELETE' });
		setDeletingSessionLoading(false);
		setSessionDeleteOpen(false);
		setDeletingSession(null);
		onRefresh();
	};

	// --- Drag & drop ---

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
		e.currentTarget.querySelector('[data-dropzone]')?.classList.add('border-primary/50', 'bg-primary/5');
	};

	const handleDragLeave = (e: React.DragEvent) => {
		if (!e.currentTarget.contains(e.relatedTarget as Node)) {
			e.currentTarget.querySelector('[data-dropzone]')?.classList.remove('border-primary/50', 'bg-primary/5');
		}
	};

	const handleDrop = (e: React.DragEvent, col: PipelineColumn) => {
		e.preventDefault();
		e.currentTarget.querySelector('[data-dropzone]')?.classList.remove('border-primary/50', 'bg-primary/5');
		if (col.type !== 'speaker') return;
		const speakerId = e.dataTransfer.getData('text/plain');
		if (speakerId) {
			const speaker = speakers.find(s => s.speakerId === speakerId);
			if (speaker && speaker.status !== col.status) {
				handleSpeakerStatusChange(speakerId, col.status);
			}
		}
	};

	// --- Column data ---

	const getColumnItems = (col: PipelineColumn) => {
		if (col.type === 'speaker') return speakers.filter(sp => sp.status === col.status);
		if (col.status === 'scheduled') return sessions.filter(s => s.status === 'upcoming');
		return sessions.filter(s => s.status === 'completed');
	};

	// --- Shared card renderers (used in both desktop & mobile) ---

	const renderSpeakerCard = (speaker: Speaker) => (
		<SpeakerCard
			key={speaker.speakerId}
			speaker={speaker}
			onClick={() => openSpeakerEdit(speaker)}
			onDelete={() => {
				setDeletingSpeaker(speaker);
				setDeleteOpen(true);
			}}
			onSchedule={speaker.status === 'confirmed' ? () => openSchedule(speaker) : undefined}
			isMoving={movingSpeakerId === speaker.speakerId}
			canDrag={isDesktop}
			onDragStart={e => {
				e.dataTransfer.setData('text/plain', speaker.speakerId);
				e.dataTransfer.effectAllowed = 'move';
			}}
		/>
	);

	const renderSessionCard = (session: Session) => (
		<SessionCard
			key={session.sessionId}
			session={session}
			onClick={() => openSessionEdit(session)}
			onDelete={() => {
				setDeletingSession(session);
				setSessionDeleteOpen(true);
			}}
		/>
	);

	return (
		<div className='space-y-4'>
			{/* Header + Add Speaker */}
			<div className='flex items-center justify-between'>
				<h2 className='text-sm font-semibold tracking-wide text-muted-foreground'>Pipeline</h2>
				<SpeakerCreateDialog
					open={createOpen}
					onOpenChange={setCreateOpen}
					form={speakerForm}
					setForm={setSpeakerForm}
					error={speakerError}
					onSubmit={handleSpeakerCreate}
				/>
			</div>

			{/* All dialogs */}
			<SpeakerEditDialog open={editOpen} onOpenChange={setEditOpen} form={speakerEditForm} setForm={setSpeakerEditForm} onSubmit={handleSpeakerEdit} />

			<ConfirmDeleteDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title='Delete Speaker'
				name={deletingSpeaker?.name}
				loading={deleting}
				onConfirm={handleSpeakerDelete}
			/>

			<ConfirmDeleteDialog
				open={sessionDeleteOpen}
				onOpenChange={setSessionDeleteOpen}
				title='Delete Session'
				name={deletingSession?.title}
				loading={deletingSessionLoading}
				onConfirm={handleSessionDelete}
			/>

			<SessionCreateDialog
				open={sessionCreateOpen}
				onOpenChange={setSessionCreateOpen}
				form={sessionForm}
				setForm={setSessionForm}
				confirmedSpeakers={confirmedSpeakers}
				sessionTitle={sessionTitle}
				onSubmit={handleSessionCreate}
			/>

			<SessionEditDialog
				open={sessionEditOpen}
				onOpenChange={setSessionEditOpen}
				form={sessionEditForm}
				setForm={setSessionEditForm}
				title={editingSession?.title}
				onSubmit={handleSessionEdit}
				onExportQuestions={editSessionQuestions.length > 0 ? handleExportQuestions : undefined}
				loadingQuestions={loadingQuestions}
			/>

			{/* Mobile column nav */}
			<div className='flex items-center justify-between md:hidden'>
				<Button variant='ghost' size='icon' className='h-7 w-7' disabled={mobileColIndex === 0} onClick={() => setMobileColIndex(i => i - 1)}>
					<ChevronLeft className='h-4 w-4' />
				</Button>
				<span className='text-xs font-medium text-muted-foreground'>
					{ALL_COLUMNS[mobileColIndex].label} ({getColumnItems(ALL_COLUMNS[mobileColIndex]).length})
				</span>
				<Button
					variant='ghost'
					size='icon'
					className='h-7 w-7'
					disabled={mobileColIndex === ALL_COLUMNS.length - 1}
					onClick={() => setMobileColIndex(i => i + 1)}>
					<ChevronRight className='h-4 w-4' />
				</Button>
			</div>

			{/* Desktop: Speakers kanban */}
			<div className='hidden md:block space-y-8'>
				<div className='grid grid-cols-5 gap-3'>
					{SPEAKER_COLUMNS.map(col => {
						const items = getColumnItems(col) as Speaker[];
						return (
							<div
								key={col.status}
								className='space-y-2 relative'
								onDragOver={handleDragOver}
								onDragLeave={handleDragLeave}
								onDrop={e => handleDrop(e, col)}>
								<ColumnHeader label={col.label} count={items.length} />
								<ScrollColumn dropzone className='border border-transparent transition-colors'>
									{items.map(renderSpeakerCard)}
								</ScrollColumn>
							</div>
						);
					})}
				</div>

				{sessions.length > 0 && (
					<>
						<div className='h-px bg-border' />
						<div>
							<h2 className='text-sm font-semibold tracking-wide text-muted-foreground mb-4'>Sessions</h2>
							<div className='grid grid-cols-2 gap-3'>
								{SESSION_COLUMNS.map(col => {
									const items = getColumnItems(col) as Session[];
									return (
										<div key={col.status} className='space-y-2'>
											<ColumnHeader label={col.label} count={items.length} />
											<ScrollColumn>{items.map(renderSessionCard)}</ScrollColumn>
										</div>
									);
								})}
							</div>
						</div>
					</>
				)}
			</div>

			{/* Mobile: single column view */}
			<div className='md:hidden overflow-hidden'>
				<AnimatePresence mode='wait'>
					<motion.div
						key={mobileColIndex}
						initial={{ opacity: 0, x: 30 }}
						animate={{ opacity: 1, x: 0 }}
						exit={{ opacity: 0, x: -30 }}
						transition={{ duration: 0.15 }}>
						{(() => {
							const col = ALL_COLUMNS[mobileColIndex];
							const items = getColumnItems(col);
							return (
								<div
									className='space-y-2'
									onDragOver={col.type === 'speaker' ? handleDragOver : undefined}
									onDragLeave={col.type === 'speaker' ? handleDragLeave : undefined}
									onDrop={col.type === 'speaker' ? e => handleDrop(e, col) : undefined}>
									<div data-dropzone className='space-y-2 min-h-[200px] rounded-lg border border-transparent p-1 transition-colors'>
										{col.type === 'speaker' && (items as Speaker[]).map(renderSpeakerCard)}
										{col.type === 'session' && (items as Session[]).map(renderSessionCard)}
										{items.length === 0 && <p className='text-center text-xs text-muted-foreground/50 py-8'>No items</p>}
									</div>
								</div>
							);
						})()}
					</motion.div>
				</AnimatePresence>
			</div>
		</div>
	);
}
