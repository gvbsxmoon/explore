'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export function QuestionForm({ sessionId, onSubmitted }: { sessionId: string; onSubmitted?: () => void }) {
	const [loading, setLoading] = useState(false);
	const [form, setForm] = useState({
		name: '',
		department: '',
		position: '',
		question: '',
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!Object.values(form).every(Boolean)) return;

		setLoading(true);
		await fetch(`/api/sessions/${sessionId}/questions`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(form),
		});
		setForm({ name: '', department: '', position: '', question: '' });
		setLoading(false);
		onSubmitted?.();
	};

	return (
		<form onSubmit={handleSubmit} className='space-y-4'>
			<div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
				<div className='space-y-1.5'>
					<Label className='text-xs font-medium text-muted-foreground'>Name *</Label>
					<Input placeholder='Your name' value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required className='text-sm' />
				</div>
				<div className='space-y-1.5'>
					<Label className='text-xs font-medium text-muted-foreground'>Department</Label>
					<Input placeholder='e.g. AWS' value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} className='text-sm' />
				</div>
				<div className='space-y-1.5'>
					<Label className='text-xs font-medium text-muted-foreground'>Position</Label>
					<Input placeholder='e.g. SDE II' value={form.position} onChange={e => setForm({ ...form, position: e.target.value })} className='text-sm' />
				</div>
			</div>
			<div className='space-y-1.5'>
				<Label className='text-xs font-medium text-muted-foreground'>Question *</Label>
				<Textarea
					placeholder='What would you like to ask the speaker?'
					value={form.question}
					onChange={e => setForm({ ...form, question: e.target.value })}
					required
					rows={3}
					className='text-sm resize-none'
				/>
			</div>
			<Button type='submit' disabled={loading} size='sm'>
				{loading ? 'Submitting...' : 'Submit Question'}
			</Button>
		</form>
	);
}
