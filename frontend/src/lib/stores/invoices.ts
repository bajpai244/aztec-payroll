import { writable } from 'svelte/store';
import { getToken } from './auth';

export interface Invoice {
	id: string;
	org_id: number;
	employee_id: string;
	amount: number;
	description: string;
	date: string;
	status: 'pending' | 'approved' | 'rejected' | 'paid';
	created_at: string;
	employee_name?: string;
	employee_email?: string;
}

const API = 'http://localhost:3002/api/invoices';

function authHeaders(): Record<string, string> {
	const token = getToken();
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {})
	};
}

export const invoices = writable<Invoice[]>([]);
export const invoiceLoading = writable(false);
export const paying = writable(false);

export async function fetchInvoices() {
	invoiceLoading.set(true);
	try {
		const res = await fetch(API, { headers: authHeaders() });
		if (res.ok) {
			invoices.set(await res.json());
		}
	} finally {
		invoiceLoading.set(false);
	}
}

export async function createInvoice(amount: number, description: string, date: string) {
	const res = await fetch(API, {
		method: 'POST',
		headers: authHeaders(),
		body: JSON.stringify({ amount, description, date })
	});
	if (res.ok) {
		const inv = await res.json();
		invoices.update((list) => [inv, ...list]);
	}
}

export async function approveInvoice(id: string) {
	const res = await fetch(`${API}/${id}/approve`, {
		method: 'PUT',
		headers: authHeaders()
	});
	if (res.ok) {
		invoices.update((list) =>
			list.map((inv) => (inv.id === id ? { ...inv, status: 'approved' as const } : inv))
		);
	}
}

export async function rejectInvoice(id: string) {
	const res = await fetch(`${API}/${id}/reject`, {
		method: 'PUT',
		headers: authHeaders()
	});
	if (res.ok) {
		invoices.update((list) =>
			list.map((inv) => (inv.id === id ? { ...inv, status: 'rejected' as const } : inv))
		);
	}
}

export async function payApprovedInvoices() {
	paying.set(true);
	try {
		const res = await fetch(`${API}/pay-approved`, {
			method: 'POST',
			headers: authHeaders()
		});
		if (res.ok) {
			const data = await res.json();
			for (const r of data.results) {
				console.log(`[AztecPay] ${r.employeeName} — $${r.amount} — ${r.link}`);
			}
			// Refresh invoices to reflect 'paid' status
			await fetchInvoices();
		} else {
			const err = await res.json().catch(() => ({ error: 'Unknown error' }));
			console.error('[AztecPay] Payment failed:', err.error);
		}
	} catch (e) {
		console.error('[AztecPay] Payment failed:', e);
	} finally {
		paying.set(false);
	}
}
