'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { SessionCard, TagFilter } from '@/components/home';
import { StaggerGrid, FadeIn } from '@/components/layout/motion';
import type { Session, TopicTag } from '@/lib/types';
import { Search } from 'lucide-react';

export function SessionsBrowser({ sessions }: { sessions: Session[] }) {
	const [search, setSearch] = useState('');
	const [selectedTags, setSelectedTags] = useState<TopicTag[]>([]);

	const filtered = sessions.filter(s => {
		const matchesSearch = !search || s.title.toLowerCase().includes(search.toLowerCase()) || s.speakerName.toLowerCase().includes(search.toLowerCase());
		const matchesTags = selectedTags.length === 0 || selectedTags.some(tag => s.tags.includes(tag));
		return matchesSearch && matchesTags;
	});

	const upcoming = filtered.filter(s => s.status === 'upcoming');
	const past = filtered.filter(s => s.status === 'completed');

	return (
		<div className='space-y-6'>
			<div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'>
				<div>
					<h1 className='text-lg font-bold'>Sessions</h1>
					<p className='text-sm text-muted-foreground'>Browse upcoming and past speaker sessions</p>
				</div>
				<div className='flex flex-col-reverse items-start sm:w-fit w-full sm:flex-row sm:items-center gap-3'>
					<TagFilter selected={selectedTags} onChange={setSelectedTags} />
					<div className='relative w-full'>
						<Search className='absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground' />
						<Input placeholder='Search...' value={search} onChange={e => setSearch(e.target.value)} className='pl-8 h-8 w-44 text-sm w-full' />
					</div>
				</div>
			</div>

			<Tabs defaultValue='upcoming'>
				<TabsList>
					<TabsTrigger value='upcoming' className='text-xs'>
						Upcoming ({upcoming.length})
					</TabsTrigger>
					<TabsTrigger value='past' className='text-xs'>
						Past ({past.length})
					</TabsTrigger>
				</TabsList>

				<TabsContent value='upcoming' className='mt-4'>
					{upcoming.length === 0 ? (
						<p className='text-sm text-muted-foreground'>No upcoming sessions.</p>
					) : (
						<StaggerGrid className='grid grid-cols-1 md:grid-cols-2 gap-4'>
							{upcoming.map(s => (
								<FadeIn key={s.sessionId}>
									<SessionCard session={s} />
								</FadeIn>
							))}
						</StaggerGrid>
					)}
				</TabsContent>

				<TabsContent value='past' className='mt-4'>
					{past.length === 0 ? (
						<p className='text-sm text-muted-foreground'>No past sessions yet.</p>
					) : (
						<StaggerGrid className='grid grid-cols-1 md:grid-cols-2 gap-4'>
							{past.map(s => (
								<FadeIn key={s.sessionId}>
									<SessionCard session={s} />
								</FadeIn>
							))}
						</StaggerGrid>
					)}
				</TabsContent>
			</Tabs>
		</div>
	);
}
