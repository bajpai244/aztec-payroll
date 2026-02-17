import { writable } from 'svelte/store';
import { browser } from '$app/environment';

export interface Admin {
	email: string;
}

const API = 'http://localhost:3002';
const TOKEN_KEY = 'aztecpay_token';

export const admin = writable<Admin | null>(null);
export const authLoading = writable(true);

function getStoredToken(): string | null {
	if (!browser) return null;
	return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
}

function clearStoredToken(): void {
	if (!browser) return;
	localStorage.removeItem(TOKEN_KEY);
	sessionStorage.removeItem(TOKEN_KEY);
}

export function getToken(): string {
	if (!browser) return '';
	return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY) ?? '';
}

// Validate stored token on startup
if (browser) {
	const token = getStoredToken();
	if (token) {
		fetch(`${API}/auth/me`, {
			headers: { Authorization: `Bearer ${token}` }
		})
			.then((res) => (res.ok ? res.json() : null))
			.then((data) => {
				if (data?.email) {
					admin.set({ email: data.email });
				} else {
					clearStoredToken();
				}
			})
			.catch(() => clearStoredToken())
			.finally(() => authLoading.set(false));
	} else {
		authLoading.set(false);
	}
}

export async function login(
	email: string,
	password: string,
	remember: boolean
): Promise<string | null> {
	try {
		const res = await fetch(`${API}/auth/login`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email, password, remember })
		});
		const data = await res.json();
		if (!res.ok) return data.error ?? 'Login failed';

		if (browser) {
			const storage = remember ? localStorage : sessionStorage;
			storage.setItem(TOKEN_KEY, data.token);
		}
		admin.set({ email: data.email });
		return null;
	} catch {
		return 'Server error — please try again';
	}
}

export function logout(): void {
	const token = getStoredToken();
	clearStoredToken();
	admin.set(null);
	if (token) {
		fetch(`${API}/auth/logout`, {
			method: 'POST',
			headers: { Authorization: `Bearer ${token}` }
		}).catch(() => {});
	}
}
