import { writable } from 'svelte/store';
import { browser } from '$app/environment';

export interface Employee {
	id: string;
	name: string;
	email: string;
	role: string;
	monthlySalary: number;
	addedAt: string;
}

const STORAGE_KEY = 'aztecpay_employees';

function load(): Employee[] {
	if (!browser) return [];
	const raw = localStorage.getItem(STORAGE_KEY);
	if (!raw) return [];
	try {
		return JSON.parse(raw) as Employee[];
	} catch {
		return [];
	}
}

function persist(list: Employee[]) {
	if (browser) {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
	}
}

export const employees = writable<Employee[]>(load());

employees.subscribe((list) => {
	persist(list);
});

export function addEmployee(name: string, email: string, role: string, monthlySalary: number) {
	employees.update((list) => [
		...list,
		{
			id: crypto.randomUUID(),
			name,
			email,
			role,
			monthlySalary,
			addedAt: new Date().toISOString()
		}
	]);
}

export function updateEmployee(id: string, fields: Partial<Omit<Employee, 'id' | 'addedAt'>>) {
	employees.update((list) =>
		list.map((e) => (e.id === id ? { ...e, ...fields } : e))
	);
}

export function removeEmployee(id: string) {
	employees.update((list) => list.filter((e) => e.id !== id));
}
