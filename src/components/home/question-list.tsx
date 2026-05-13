'use client';

import { useState } from 'react';
import type { QuestionWithOwnership } from '@/lib/types';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from '@/components/ui/dialog';
import { Pencil, Trash2 } from 'lucide-react';

interface EditForm {
	name: string;
	department: string;
	position: string;
	question: string;
}

export function QuestionList({
	questions,
	sessionId,
	onMutated,
	canMutate = true,
}: {
	questions: QuestionWithOwnership[];
	sessionId: string;
	onMutated?: () => void;
	canMutate?: boolean;
}) {
	const [editingQuestion, setEditingQuestion] = useState<QuestionWithOwnership | null>(null);
	const [editForm, setEditForm] = useState<EditForm>({ name: '', department: '', position: '', question: '' });
	const [deletingQuestion, setDeletingQuestion] = useState<QuestionWithOwnership | null>(null);
	const [loading, setLoading] = useState(false);

	const isEditValid = editForm.name.trim() && editForm.department.trim() && editForm.position.trim() && editForm.question.trim();

	const openEdit = (q: QuestionWithOwnership) => {
		setEditForm({ name: q.name, department: q.department, position: q.position, question: q.question });
		setEditingQuestion(q);
	};

	const handleEdit = async () => {
		if (!editingQuestion || !isEditValid) return;
		setLoading(true);
		await fetch(`/api/sessions/${sessionId}/questions/${editingQuestion.questionId}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				name: editForm.name.trim(),
				department: editForm.department.trim(),
				position: editForm.position.trim(),
				question: editForm.question.trim(),
			}),
		});
		setLoading(false);
		setEditingQuestion(null);
		onMutated?.();
	};

	const handleDelete = async () => {
		if (!deletingQuestion) return;
		setLoading(true);
		await fetch(`/api/sessions/${sessionId}/questions/${deletingQuestion.questionId}`, {
			method: 'DELETE',
		});
		setLoading(false);
		setDeletingQuestion(null);
		onMutated?.();
	};

	if (questions.length === 0) {
		return <p className='text-sm text-muted-foreground'>No questions yet.</p>;
	}

	return (
		<>
			<div className='space-y-3'>
				{questions.map((q, i) => (
					<div key={q.questionId}>
						{i > 0 && <Separator className='mb-3' />}
						<div className='flex items-start justify-between gap-2'>
							<div className='min-w-0 flex-1'>
								<p className='text-sm'>{q.question}</p>
								<p className='text-xs text-muted-foreground mt-1'>
									{q.name}
									{q.position && ` · ${q.position}`}
									{q.department && ` · ${q.department}`}
								</p>
							</div>
							{canMutate && q.isOwner && (
								<div className='flex gap-1 shrink-0'>
									<Button variant='ghost' size='icon-sm' onClick={() => openEdit(q)} className='text-muted-foreground hover:text-foreground'>
										<Pencil className='h-3 w-3' />
									</Button>
									<Button variant='ghost' size='icon-sm' onClick={() => setDeletingQuestion(q)} className='text-muted-foreground hover:text-destructive'>
										<Trash2 className='h-3 w-3' />
									</Button>
								</div>
							)}
						</div>
					</div>
				))}
			</div>

			{/* Edit Dialog */}
			<Dialog open={!!editingQuestion} onOpenChange={(open) => !open && setEditingQuestion(null)}>
				<DialogContent className='max-md:inset-0 max-md:top-0 max-md:left-0 max-md:translate-x-0 max-md:translate-y-0 max-md:max-w-none max-md:h-full max-md:rounded-none max-md:overflow-y-auto'>
					<DialogHeader>
						<DialogTitle>Edit Question</DialogTitle>
					</DialogHeader>
					<div className='space-y-4'>
						<div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
							<div className='space-y-1.5'>
								<Label className='text-xs font-medium text-muted-foreground'>Name *</Label>
								<Input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required className='text-sm' />
							</div>
							<div className='space-y-1.5'>
								<Label className='text-xs font-medium text-muted-foreground'>Department *</Label>
								<Input value={editForm.department} onChange={(e) => setEditForm({ ...editForm, department: e.target.value })} required className='text-sm' />
							</div>
							<div className='space-y-1.5'>
								<Label className='text-xs font-medium text-muted-foreground'>Position *</Label>
								<Input value={editForm.position} onChange={(e) => setEditForm({ ...editForm, position: e.target.value })} required className='text-sm' />
							</div>
						</div>
						<div className='space-y-1.5'>
							<Label className='text-xs font-medium text-muted-foreground'>Question *</Label>
							<Textarea value={editForm.question} onChange={(e) => setEditForm({ ...editForm, question: e.target.value })} rows={4} required className='text-sm resize-none' />
						</div>
					</div>
					<DialogFooter>
						<Button variant='outline' size='sm' onClick={() => setEditingQuestion(null)}>
							Cancel
						</Button>
						<Button size='sm' disabled={loading || !isEditValid} onClick={handleEdit}>
							{loading ? 'Saving...' : 'Save'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Delete Confirm Dialog */}
			<Dialog open={!!deletingQuestion} onOpenChange={(open) => !open && setDeletingQuestion(null)}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Delete Question</DialogTitle>
					</DialogHeader>
					<p className='text-sm text-muted-foreground'>Are you sure you want to delete this question? This action cannot be undone.</p>
					<DialogFooter>
						<Button variant='outline' size='sm' onClick={() => setDeletingQuestion(null)}>
							Cancel
						</Button>
						<Button variant='destructive' size='sm' disabled={loading} onClick={handleDelete}>
							{loading ? 'Deleting...' : 'Delete'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	);
}
