'use client';

import { useEffect, useState } from 'react';

/**
 * Semantic wrapper for useEffect with empty deps.
 * Use ONLY for: browser API subscriptions, data fetching on mount, external system sync.
 * Never for derived state — compute that inline instead.
 */
export function useOnMountEffect(effect: () => void | (() => void)) {
	// eslint-disable-next-line react-hooks/exhaustive-deps
	useEffect(effect, []);
}

export function useIsDesktop(breakpoint = 900) {
	const [isDesktop, setIsDesktop] = useState(false);

	useOnMountEffect(() => {
		const mq = window.matchMedia(`(min-width: ${breakpoint}px)`);
		setIsDesktop(mq.matches);
		const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
		mq.addEventListener('change', handler);
		return () => mq.removeEventListener('change', handler);
	});

	return isDesktop;
}
