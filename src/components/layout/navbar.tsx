'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/layout/auth-provider';

export function Navbar() {
	const { isAuthenticated } = useAuth();
	const pathname = usePathname();

	return (
		<nav className='border-b border-border/50'>
			<div className='mx-auto max-w-[1280px] px-6 flex h-14 items-center justify-between'>
				<Link href='/sessions' className='font-logo text-lg font-bold tracking-tight'>
					/explore
				</Link>
				<div className='flex items-center gap-6'>
					<Link
						href='/sessions'
						className={`text-sm font-medium transition-colors hover:text-foreground ${pathname.startsWith('/sessions') ? 'text-foreground' : 'text-muted-foreground'}`}
					>
						Sessions
					</Link>
					{isAuthenticated ? (
						<Link
							href='/admin'
							className={`text-sm font-medium transition-colors hover:text-foreground ${pathname.startsWith('/admin') ? 'text-foreground' : 'text-muted-foreground'}`}
						>
							Admin Portal
						</Link>
					) : (
						<Link
							href='/admin/login'
							className='text-sm font-medium transition-colors hover:text-foreground text-muted-foreground'
						>
							Log in
						</Link>
					)}
				</div>
			</div>
		</nav>
	);
}
