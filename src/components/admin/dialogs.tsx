'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Loader2 } from 'lucide-react';
import type { Speaker, SpeakerStatus, TopicTag } from '@/lib/types';
import { SPEAKER_STATUSES } from '@/lib/types';
import { FormField, DatePicker, DateTimePicker, AliasInput, TagPicker } from './ui';
import type { SpeakerCreateForm, SpeakerEditForm, SessionCreateForm, SessionEditForm } from './types';
import { validateAlias } from './types';

// --- Speaker Create ---

export function SpeakerCreateDialog({
	open,
	onOpenChange,
	form,
	setForm,
	error,
	onSubmit,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	form: SpeakerCreateForm;
	setForm: (f: SpeakerCreateForm) => void;
	error: string;
	onSubmit: (e: React.FormEvent) => void;
}) {
	const isValid = !form.contactedBy || !validateAlias(form.contactedBy);

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogTrigger render={<Button size='sm' className='text-xs gap-1.5' />}>
				<Plus className='h-3 w-3' />
				Add Speaker
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle className='text-base font-semibold'>Add Speaker</DialogTitle>
				</DialogHeader>
				<form id='speaker-create-form' onSubmit={onSubmit} className='space-y-4'>
					<div className='grid grid-cols-2 gap-3'>
						<FormField label='First Name *'>
							<Input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required className='text-sm' />
						</FormField>
						<FormField label='Last Name *'>
							<Input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required className='text-sm' />
						</FormField>
						<FormField label='Role'>
							<Input value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className='text-sm' />
						</FormField>
						<FormField label='Organization'>
							<Input value={form.org} onChange={e => setForm({ ...form, org: e.target.value })} className='text-sm' />
						</FormField>
						<FormField label='Contacted By'>
							<AliasInput value={form.contactedBy} onChange={v => setForm({ ...form, contactedBy: v })} />
						</FormField>
						<FormField label='Contact Date'>
							<DatePicker value={form.contactDate} onChange={v => setForm({ ...form, contactDate: v })} />
						</FormField>
					</div>
					<div className='flex items-center gap-2'>
						<Checkbox id='isInternal' checked={form.isInternal} onCheckedChange={checked => setForm({ ...form, isInternal: !!checked })} />
						<Label htmlFor='isInternal' className='text-xs text-muted-foreground'>
							Internal speaker (Amazon)
						</Label>
					</div>
					<FormField label='Notes'>
						<Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className='text-sm resize-none' />
					</FormField>
					{error && <p className='text-xs text-destructive'>{error}</p>}
				</form>
				<DialogFooter>
					<Button type='submit' form='speaker-create-form' size='sm' disabled={!isValid}>
						Add Speaker
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

// --- Speaker Edit ---

export function SpeakerEditDialog({
	open,
	onOpenChange,
	form,
	setForm,
	onSubmit,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	form: SpeakerEditForm;
	setForm: (f: SpeakerEditForm) => void;
	onSubmit: (e: React.FormEvent) => void;
}) {
	const isValid = !form.contactedBy || !validateAlias(form.contactedBy);

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className='max-md:inset-0 max-md:top-0 max-md:left-0 max-md:translate-x-0 max-md:translate-y-0 max-md:max-w-none max-md:h-full max-md:rounded-none max-md:overflow-y-auto'>
				<DialogHeader>
					<DialogTitle className='text-base font-semibold'>Edit Speaker</DialogTitle>
				</DialogHeader>
				<form id='speaker-edit-form' onSubmit={onSubmit} className='space-y-4'>
					<div className='grid grid-cols-2 gap-3'>
						<FormField label='Name *' className='col-span-2'>
							<Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required className='text-sm' />
						</FormField>
						<FormField label='Role'>
							<Input value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className='text-sm' />
						</FormField>
						<FormField label='Organization'>
							<Input value={form.org} onChange={e => setForm({ ...form, org: e.target.value })} className='text-sm' />
						</FormField>
						<FormField label='Contacted By'>
							<AliasInput value={form.contactedBy} onChange={v => setForm({ ...form, contactedBy: v })} />
						</FormField>
						<FormField label='Contact Date'>
							<DatePicker value={form.contactDate} onChange={v => setForm({ ...form, contactDate: v })} />
						</FormField>
					</div>
					<div className='flex items-center gap-2'>
						<Checkbox
							id='editIsInternal'
							checked={form.isInternal}
							onCheckedChange={checked => setForm({ ...form, isInternal: !!checked })}
						/>
						<Label htmlFor='editIsInternal' className='text-xs text-muted-foreground'>
							Internal speaker (Amazon)
						</Label>
					</div>
					<FormField label='Notes'>
						<Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} className='text-sm' />
					</FormField>
					<FormField label='Status'>
						<Select value={form.status} onValueChange={v => setForm({ ...form, status: (v ?? form.status) as SpeakerStatus })}>
							<SelectTrigger className='text-sm'>
								{SPEAKER_STATUSES.find(s => s.value === form.status)?.label ?? form.status}
							</SelectTrigger>
							<SelectContent>
								{SPEAKER_STATUSES.map(s => (
									<SelectItem key={s.value} value={s.value} className='text-xs'>
										{s.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</FormField>
				</form>
				<DialogFooter>
					<Button type='button' variant='ghost' size='sm' onClick={() => onOpenChange(false)}>
						Cancel
					</Button>
					<Button type='submit' form='speaker-edit-form' size='sm' disabled={!isValid}>
						Save
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

// --- Session Create ---

export function SessionCreateDialog({
	open,
	onOpenChange,
	form,
	setForm,
	confirmedSpeakers,
	sessionTitle,
	onSubmit,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	form: SessionCreateForm;
	setForm: (f: SessionCreateForm) => void;
	confirmedSpeakers: Speaker[];
	sessionTitle: string;
	onSubmit: (e: React.FormEvent) => void;
}) {
	const toggleTag = (tag: TopicTag) => {
		setForm({ ...form, tags: form.tags.includes(tag) ? form.tags.filter(t => t !== tag) : [...form.tags, tag] });
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle className='text-base font-semibold'>Schedule Session</DialogTitle>
				</DialogHeader>
				<form id='session-create-form' onSubmit={onSubmit} className='space-y-4'>
					<FormField label='Speaker *'>
						<Select value={form.speakerId} onValueChange={v => setForm({ ...form, speakerId: v ?? '' })}>
							<SelectTrigger className='text-sm'>
								{form.speakerId
									? (confirmedSpeakers.find(s => s.speakerId === form.speakerId)?.name ?? 'Select speaker')
									: 'Select confirmed speaker'}
							</SelectTrigger>
							<SelectContent>
								{confirmedSpeakers.length === 0 && (
									<SelectItem value='_none' disabled className='text-xs'>
										No confirmed speakers
									</SelectItem>
								)}
								{confirmedSpeakers.map(s => (
									<SelectItem key={s.speakerId} value={s.speakerId} className='text-xs'>
										{s.name} — {s.org}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</FormField>
					<FormField label='Title'>
						<Input value={sessionTitle} readOnly disabled className='text-sm' />
					</FormField>
					<FormField label='Description'>
						<Textarea
							value={form.description}
							onChange={e => setForm({ ...form, description: e.target.value })}
							rows={2}
							className='text-sm resize-none'
						/>
					</FormField>
					<FormField label='Date & Time *'>
						<DateTimePicker value={form.date} onChange={v => setForm({ ...form, date: v })} />
					</FormField>
					<FormField label='Zoom Link'>
						<Input
							value={form.zoomLink}
							onChange={e => setForm({ ...form, zoomLink: e.target.value })}
							placeholder='https://zoom.us/...'
							className='text-sm'
						/>
					</FormField>
					<FormField label='Topics *'>
						<TagPicker selected={form.tags} onToggle={toggleTag} />
					</FormField>
				</form>
				<DialogFooter>
					<Button type='submit' form='session-create-form' size='sm' disabled={!form.speakerId || !form.date || form.tags.length === 0}>
						Schedule Session
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

// --- Session Edit ---

export function SessionEditDialog({
	open,
	onOpenChange,
	form,
	setForm,
	title,
	onSubmit,
	onExportQuestions,
	loadingQuestions,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	form: SessionEditForm;
	setForm: (f: SessionEditForm) => void;
	title: string | undefined;
	onSubmit: (e: React.FormEvent) => void;
	onExportQuestions?: () => void;
	loadingQuestions?: boolean;
}) {
	const toggleTag = (tag: TopicTag) => {
		setForm({ ...form, tags: form.tags.includes(tag) ? form.tags.filter(t => t !== tag) : [...form.tags, tag] });
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className='max-md:inset-0 max-md:top-0 max-md:left-0 max-md:translate-x-0 max-md:translate-y-0 max-md:max-w-none max-md:h-full max-md:rounded-none max-md:overflow-y-auto'>
				<DialogHeader>
					<DialogTitle className='text-base font-semibold'>{title}</DialogTitle>
				</DialogHeader>
				<form id='session-edit-form' onSubmit={onSubmit} className='space-y-4'>
					<FormField label='Description'>
						<Textarea
							value={form.description}
							onChange={e => setForm({ ...form, description: e.target.value })}
							rows={2}
							className='text-sm resize-none'
						/>
					</FormField>
					<FormField label='Date & Time'>
						<DateTimePicker value={form.date} onChange={v => setForm({ ...form, date: v })} />
					</FormField>
					<FormField label='Zoom Link'>
						<Input
							value={form.zoomLink}
							onChange={e => setForm({ ...form, zoomLink: e.target.value })}
							placeholder='https://zoom.us/...'
							className='text-sm'
						/>
					</FormField>
					<FormField label='Topics'>
						<TagPicker selected={form.tags} onToggle={toggleTag} />
					</FormField>
					<div className='grid grid-cols-2 gap-3'>
						<FormField label='Video Recording Link'>
							<Input
								value={form.videoLink}
								onChange={e => setForm({ ...form, videoLink: e.target.value })}
								placeholder='https://...'
								className='text-sm'
							/>
						</FormField>
						<FormField label='Figma Slides Link'>
							<Input
								value={form.slidesLink}
								onChange={e => setForm({ ...form, slidesLink: e.target.value })}
								placeholder='https://figma.com/...'
								className='text-sm'
							/>
						</FormField>
					</div>

					{form.status !== 'completed' && (
						<FormField label='Status'>
							<Select value={form.status} onValueChange={v => setForm({ ...form, status: v ?? form.status })}>
								<SelectTrigger className='text-sm'>{form.status === 'upcoming' ? 'Upcoming' : 'Completed'}</SelectTrigger>
								<SelectContent>
									<SelectItem value='upcoming' className='text-xs'>
										Upcoming
									</SelectItem>
									<SelectItem value='completed' className='text-xs'>
										Completed
									</SelectItem>
								</SelectContent>
							</Select>
						</FormField>
					)}

				</form>
				<DialogFooter>
					{loadingQuestions && (
						<Loader2 className='h-4 w-4 animate-spin text-muted-foreground self-center' />
					)}
					{onExportQuestions && (
						<Button type='button' variant='ghost' size='sm' onClick={onExportQuestions}>
							Export Questions
						</Button>
					)}
					<Button type='submit' form='session-edit-form' size='sm'>
						Save
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
