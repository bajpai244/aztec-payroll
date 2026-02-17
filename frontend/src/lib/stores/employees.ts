import { writable } from 'svelte/store';

export interface Employee {
	id: string;
	name: string;
	email: string;
	role: string;
	monthly_salary: number;
	added_at: string;
}

const API = 'http://localhost:3002/api/employees';

export const employees = writable<Employee[]>([]);
export const loading = writable(false);

export async function fetchEmployees() {
	loading.set(true);
	try {
		const res = await fetch(API);
		const data = await res.json();
		employees.set(data);
	} finally {
		loading.set(false);
	}
}

export async function addEmployee(name: string, email: string, role: string, monthlySalary: number) {
	const res = await fetch(API, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ name, email, role, monthly_salary: monthlySalary })
	});
	if (res.ok) {
		const emp = await res.json();
		employees.update((list) => [emp, ...list]);
	}
}

export async function updateEmployee(id: string, fields: { name: string; email: string; role: string; monthlySalary: number }) {
	const res = await fetch(`${API}/${id}`, {
		method: 'PUT',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			name: fields.name,
			email: fields.email,
			role: fields.role,
			monthly_salary: fields.monthlySalary
		})
	});
	if (res.ok) {
		const updated = await res.json();
		employees.update((list) => list.map((e) => (e.id === id ? updated : e)));
	}
}

export async function removeEmployee(id: string) {
	const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
	if (res.ok) {
		employees.update((list) => list.filter((e) => e.id !== id));
	}
}
