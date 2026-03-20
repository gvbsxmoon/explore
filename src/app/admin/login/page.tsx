'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from '@/lib/auth';
import { useAuth } from '@/components/layout/auth-provider';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
	const router = useRouter();
	const { refreshSession } = useAuth();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');
		setLoading(true);

		try {
			await signIn(email, password);
			await refreshSession();
			router.push('/admin');
		} catch (err: unknown) {
			setError(err instanceof Error ? err.message : 'Authentication failed');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className='flex items-center justify-center min-h-[60vh]'>
			<div className='w-full max-w-xs space-y-6'>
				<div className='space-y-1'>
					<h1 className='text-lg font-bold'>Internal Login</h1>
					<p className='text-sm text-muted-foreground'>Sign in to manage sessions and speakers</p>
				</div>

				<form onSubmit={handleSubmit} className='space-y-4'>
					<Input type='email' value={email} onChange={e => setEmail(e.target.value)} placeholder='you@amazon.com' required className='text-sm' />

					<Input type='password' value={password} placeholder='Password' onChange={e => setPassword(e.target.value)} required className='text-sm' />

					{error && <p className='text-xs text-destructive'>{error}</p>}

					<Button type='submit' className='w-full' disabled={loading}>
						{loading ? (
							<>
								<Loader2 className='mr-1.5 h-3.5 w-3.5 animate-spin' />
								Signing in…
							</>
						) : (
							'Sign In'
						)}
					</Button>
				</form>
			</div>
		</div>
	);
}
