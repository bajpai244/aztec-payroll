import { writable } from 'svelte/store';
import { browser } from '$app/environment';

export interface Admin {
	email: string;
}

interface StoredSession {
	email: string;
	loginAt: number;
}

const ADMIN_EMAIL = 'admin@aztecpay.com';
const ADMIN_PASSWORD = 'aztec123';
const STORAGE_KEY = 'aztecpay_session';
const MAX_AGE_MS = 2 * 24 * 60 * 60 * 1000; // 2 days

function loadSession(): Admin | null {
	if (!browser) return null;
	const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY);
	if (!raw) return null;
	try {
		const stored: StoredSession = JSON.parse(raw);
		if (Date.now() - stored.loginAt > MAX_AGE_MS) {
			localStorage.removeItem(STORAGE_KEY);
			sessionStorage.removeItem(STORAGE_KEY);
			return null;
		}
		return { email: stored.email };
	} catch {
		return null;
	}
}

export const admin = writable<Admin | null>(loadSession());

export function login(email: string, password: string, remember: boolean): string | null {
	if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
		const session: StoredSession = { email, loginAt: Date.now() };
		admin.set({ email });
		if (browser) {
			const storage = remember ? localStorage : sessionStorage;
			storage.setItem(STORAGE_KEY, JSON.stringify(session));
		}
		return null;
	}
	return 'Invalid email or password';
}

export function logout() {
	admin.set(null);
	if (browser) {
		localStorage.removeItem(STORAGE_KEY);
		sessionStorage.removeItem(STORAGE_KEY);
	}
}
