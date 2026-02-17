import { writable } from 'svelte/store';
import { getToken } from './auth';

const API = 'http://localhost:3002/api/aztec/balance';

export const serverBalance = writable<number | null>(null);
export const balanceLoading = writable(false);
export const balanceError = writable<string | null>(null);

export async function fetchBalance() {
	const token = getToken();
	if (!token) return;

	balanceLoading.set(true);
	balanceError.set(null);
	try {
		const res = await fetch(API, {
			headers: { Authorization: `Bearer ${token}` }
		});
		if (res.ok) {
			const data = await res.json();
			serverBalance.set(data.balance);
		} else {
			const data = await res.json().catch(() => ({ error: 'Unknown error' }));
			balanceError.set(data.error);
		}
	} catch {
		balanceError.set('Cannot reach server');
	} finally {
		balanceLoading.set(false);
	}
}
