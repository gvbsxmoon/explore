'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { getCurrentSession, signOut, getIdToken } from '@/lib/auth';
import { useOnMountEffect } from '@/lib/hooks';

interface AuthContext {
	isAuthenticated: boolean;
	loading: boolean;
	token: string | null;
	logout: () => void;
	refreshSession: () => Promise<void>;
}

const AuthCtx = createContext<AuthContext>({
	isAuthenticated: false,
	loading: true,
	token: null,
	logout: () => {},
	refreshSession: async () => {},
});

export function useAuth() {
	return useContext(AuthCtx);
}

export function AuthProvider({ children }: { children: ReactNode }) {
	const [loading, setLoading] = useState(true);
	const [token, setToken] = useState<string | null>(null);

	useOnMountEffect(() => {
		getCurrentSession().then(session => {
			if (session) {
				getIdToken().then(setToken);
			}
			setLoading(false);
		});
	});

	const refreshSession = async () => {
		const idToken = await getIdToken();
		setToken(idToken);
	};

	const logout = () => {
		signOut();
		setToken(null);
		window.location.href = '/admin/login';
	};

	return <AuthCtx.Provider value={{ isAuthenticated: !!token, loading, token, logout, refreshSession }}>{children}</AuthCtx.Provider>;
}
