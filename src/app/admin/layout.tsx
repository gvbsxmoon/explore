'use client';

import { useAuth } from '@/components/layout/auth-provider';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { Skeleton } from '@/components/layout/motion';

function AuthGate({ children }: { children: ReactNode }) {
	const { isAuthenticated, loading } = useAuth();
	const pathname = usePathname();
	const router = useRouter();

	useEffect(() => {
		if (!loading && !isAuthenticated && pathname !== '/admin/login') {
			router.push('/admin/login');
		}
	}, [loading, isAuthenticated, pathname, router]);

	if (loading) {
		return (
			<div className='space-y-4'>
				<Skeleton className='h-6 w-24' />
				<Skeleton className='h-4 w-48' />
			</div>
		);
	}

	if (!isAuthenticated && pathname !== '/admin/login') {
		return null;
	}

	return <>{children}</>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
	return <AuthGate>{children}</AuthGate>;
}
