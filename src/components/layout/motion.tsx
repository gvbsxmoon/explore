'use client';

import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const staggerVariants: Variants = {
	hidden: {},
	show: { transition: { staggerChildren: 0.06 } },
};

const fadeUpVariants: Variants = {
	hidden: { opacity: 0, y: 12 },
	show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

export function StaggerGrid({ children, className }: { children: ReactNode; className?: string }) {
	return (
		<motion.div variants={staggerVariants} initial='hidden' animate='show' className={className}>
			{children}
		</motion.div>
	);
}

export function FadeIn({ children, className }: { children: ReactNode; className?: string }) {
	return (
		<motion.div variants={fadeUpVariants} className={className}>
			{children}
		</motion.div>
	);
}

export function Skeleton({ className }: { className?: string }) {
	return <div className={cn('animate-pulse rounded-lg bg-muted', className)} />;
}

export function CardSkeleton() {
	return (
		<div className='rounded-lg border border-border/60 p-4 space-y-3'>
			<Skeleton className='h-5 w-3/4' />
			<Skeleton className='h-4 w-1/2' />
			<div className='flex gap-2 pt-2'>
				<Skeleton className='h-5 w-16 rounded-full' />
				<Skeleton className='h-5 w-16 rounded-full' />
			</div>
			<Skeleton className='h-4 w-2/3' />
		</div>
	);
}

export function PageSkeleton({ cards = 4 }: { cards?: number }) {
	return (
		<div className='space-y-6'>
			<div className='space-y-2'>
				<Skeleton className='h-6 w-32' />
				<Skeleton className='h-4 w-64' />
			</div>
			<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
				{Array.from({ length: cards }, (_, i) => (
					<CardSkeleton key={i} />
				))}
			</div>
		</div>
	);
}
