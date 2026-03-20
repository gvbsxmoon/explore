'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Pipeline } from '@/components/admin/pipeline';
import { PageSkeleton } from '@/components/layout/motion';
import { useAuth } from '@/components/layout/auth-provider';
import { useOnMountEffect } from '@/lib/hooks';
import type { Speaker, Session } from '@/lib/types';
import { LogOut } from 'lucide-react';

export default function AdminPage() {
	const { logout } = useAuth();
	const [speakers, setSpeakers] = useState<Speaker[]>([]);
	const [sessions, setSessions] = useState<Session[]>([]);
	const [loaded, setLoaded] = useState(false);

	const loadData = () => {
		Promise.all([fetch('/api/speakers').then(r => r.json()), fetch('/api/sessions').then(r => r.json())]).then(([s, sess]) => {
			setSpeakers(s);
			setSessions(sess);
			setLoaded(true);
		});
	};

	useOnMountEffect(loadData);

	if (!loaded) return <PageSkeleton cards={5} />;

	return (
		<div className='space-y-6'>
			<div className='flex items-center justify-between'>
				<div>
					<h1 className='text-lg font-bold'>Admin</h1>
					<p className='text-sm text-muted-foreground'>Manage speakers and sessions</p>
				</div>
				<Button variant='ghost' size='sm' onClick={logout} className='text-xs gap-1.5'>
					<LogOut className='h-3 w-3' />
					Sign Out
				</Button>
			</div>

			<Pipeline speakers={speakers} sessions={sessions} onRefresh={loadData} />
		</div>
	);
}
