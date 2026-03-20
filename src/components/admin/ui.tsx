'use client';

import { useState, type ReactNode } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { CalendarIcon, Loader2 } from 'lucide-react';
import type { TopicTag } from '@/lib/types';
import { TOPIC_TAGS } from '@/lib/types';
import { cn } from '@/lib/utils';
import { formatDate, validateAlias } from './types';

// --- FormField: eliminates repeated div>Label+children pattern ---

export function FormField({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
	return (
		<div className={cn('space-y-1.5', className)}>
			<Label className='text-xs text-muted-foreground'>{label}</Label>
			{children}
		</div>
	);
}

// --- DatePicker ---

export function DatePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
	const [open, setOpen] = useState(false);
	const selected = value ? new Date(value) : undefined;

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				render={<Button variant='outline' className={cn('h-8 w-full justify-start text-left text-xs font-normal', !value && 'text-muted-foreground')} />}>
				<CalendarIcon className='mr-1.5 h-3 w-3' />
				{value ? formatDate(value) : 'Pick a date'}
			</PopoverTrigger>
			<PopoverContent className='w-auto p-0' align='start'>
				<Calendar
					mode='single'
					selected={selected}
					onSelect={date => {
						onChange(date ? date.toISOString().split('T')[0] : '');
						setOpen(false);
					}}
				/>
			</PopoverContent>
		</Popover>
	);
}

// --- DateTimePicker ---

export function DateTimePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
	const [open, setOpen] = useState(false);
	const date = value ? new Date(value) : undefined;
	const timeStr = date ? `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}` : '';

	const handleDateSelect = (d: Date | undefined) => {
		if (!d) return;
		const existing = date ?? new Date();
		d.setHours(existing.getHours(), existing.getMinutes());
		onChange(d.toISOString());
		setOpen(false);
	};

	const handleTimeChange = (t: string) => {
		const [h, m] = t.split(':').map(Number);
		const d = date ? new Date(date) : new Date();
		d.setHours(h, m);
		onChange(d.toISOString());
	};

	const displayDate = date ? date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

	return (
		<div className='flex gap-2'>
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger
					render={<Button variant='outline' className={cn('h-8 flex-1 justify-start text-left text-xs font-normal', !value && 'text-muted-foreground')} />}>
					<CalendarIcon className='mr-1.5 h-3 w-3' />
					{displayDate || 'Pick date'}
				</PopoverTrigger>
				<PopoverContent className='w-auto p-0' align='start'>
					<Calendar mode='single' selected={date} onSelect={handleDateSelect} />
				</PopoverContent>
			</Popover>
			<Input type='time' value={timeStr} onChange={e => handleTimeChange(e.target.value)} className='w-[100px] text-xs' />
		</div>
	);
}

// --- AliasInput ---

export function AliasInput({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
	const error = validateAlias(value);
	return (
		<div className='space-y-1'>
			<Input
				value={value}
				onChange={e => onChange(e.target.value.toLowerCase())}
				placeholder='alias@'
				className={cn('text-sm', error && value && 'border-destructive', className)}
			/>
			{error && value && <p className='text-[10px] text-destructive'>{error}</p>}
		</div>
	);
}

// --- TagPicker: replaces duplicated tag toggle in session create & edit ---

export function TagPicker({ selected, onToggle }: { selected: TopicTag[]; onToggle: (tag: TopicTag) => void }) {
	return (
		<div className='flex gap-2'>
			{TOPIC_TAGS.map(tag => (
				<button key={tag} type='button' onClick={() => onToggle(tag)}>
					<Badge variant={selected.includes(tag) ? 'default' : 'outline'} className='text-xs cursor-pointer'>
						{tag}
					</Badge>
				</button>
			))}
		</div>
	);
}

// --- ColumnHeader: replaces duplicated header in every kanban column ---

export function ColumnHeader({ label, count }: { label: string; count: number }) {
	return (
		<div className='flex items-center justify-between px-1 py-1.5'>
			<span className='text-xs font-medium text-muted-foreground'>{label}</span>
			<span className='text-[10px] text-muted-foreground/60 tabular-nums'>{count}</span>
		</div>
	);
}

// --- ScrollColumn: replaces duplicated scroll container + gradient shadow ---

export function ScrollColumn({ children, className, dropzone }: { children: ReactNode; className?: string; dropzone?: boolean }) {
	return (
		<div className='relative'>
			<div className='absolute bottom-0 inset-x-0 h-4 bg-gradient-to-t from-background to-transparent z-10 pointer-events-none' />
			<div {...(dropzone ? { 'data-dropzone': true } : {})} className={cn('space-y-2 sm:h-[400px] h-full overflow-auto no-scrollbar p-1', className)}>
				<AnimatePresence mode='popLayout'>{children}</AnimatePresence>
			</div>
		</div>
	);
}

// --- ConfirmDeleteDialog: replaces duplicated speaker & session delete dialogs ---

export function ConfirmDeleteDialog({
	open,
	onOpenChange,
	title,
	name,
	loading,
	onConfirm,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	name: string | undefined;
	loading: boolean;
	onConfirm: () => void;
}) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle className='text-base font-semibold'>{title}</DialogTitle>
					<DialogDescription>
						Are you sure you want to delete <strong>{name}</strong>? This action cannot be undone.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button variant='ghost' size='sm' onClick={() => onOpenChange(false)} disabled={loading}>
						Cancel
					</Button>
					<Button variant='destructive' size='sm' onClick={onConfirm} disabled={loading}>
						{loading ? (
							<>
								<Loader2 className='mr-1.5 h-3 w-3 animate-spin' />
								Deleting…
							</>
						) : (
							'Delete'
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
