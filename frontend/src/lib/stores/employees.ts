import { writable } from 'svelte/store';
import { getToken } from './auth';

export interface Employee {
	id: string;
	name: string;
	email: string;
}

const API = 'http://localhost:3002/api/employees';

function authHeaders(): Record<string, string> {
	const token = getToken();
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {})
	};
}

export const employees = writable<Employee[]>([]);
export const loading = writable(false);

export async function fetchEmployees() {
	loading.set(true);
	try {
		const res = await fetch(API, { headers: authHeaders() });
		if (res.ok) {
			employees.set(await res.json());
		}
	} finally {
		loading.set(false);
	}
}
