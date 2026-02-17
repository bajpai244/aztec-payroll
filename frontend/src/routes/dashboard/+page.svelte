<script lang="ts">
	import { goto } from '$app/navigation';
	import { admin, logout } from '$lib/stores/auth';
	import {
		employees,
		loading,
		fetchEmployees,
		addEmployee,
		updateEmployee,
		removeEmployee,
		type Employee
	} from '$lib/stores/employees';

	let name = $state('');
	let email = $state('');
	let role = $state('');
	let salary = $state('');
	let showForm = $state(false);

	let editingId = $state<string | null>(null);
	let editName = $state('');
	let editEmail = $state('');
	let editRole = $state('');
	let editSalary = $state('');

	// Redirect if not logged in
	$effect(() => {
		const unsub = admin.subscribe((val) => {
			if (!val) goto('/');
		});
		return unsub;
	});

	// Load employees on mount
	$effect(() => {
		fetchEmployees();
	});

	async function handleAdd(e: Event) {
		e.preventDefault();
		const parsed = parseFloat(salary);
		if (!name || !email || !role || !salary || isNaN(parsed) || parsed <= 0) return;
		await addEmployee(name, email, role, parsed);
		name = '';
		email = '';
		role = '';
		salary = '';
		showForm = false;
	}

	function startEdit(emp: Employee) {
		editingId = emp.id;
		editName = emp.name;
		editEmail = emp.email;
		editRole = emp.role;
		editSalary = String(emp.monthly_salary);
	}

	function cancelEdit() {
		editingId = null;
	}

	async function saveEdit() {
		if (!editingId) return;
		const parsed = parseFloat(editSalary);
		if (!editName || !editEmail || !editRole || isNaN(parsed) || parsed <= 0) return;
		await updateEmployee(editingId, {
			name: editName,
			email: editEmail,
			role: editRole,
			monthlySalary: parsed
		});
		editingId = null;
	}

	function formatCurrency(amount: number): string {
		return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
	}

	function handleLogout() {
		logout();
		goto('/');
	}
</script>

<svelte:head>
	<title>Aztec Pay - Dashboard</title>
</svelte:head>

<div class="dashboard">
	<header>
		<div class="header-left">
			<div class="logo-icon">A</div>
			<h1>Aztec Pay</h1>
		</div>
		<button class="btn-ghost" onclick={handleLogout}>Sign Out</button>
	</header>

	<main>
		<div class="section-header">
			<div>
				<h2>Employees</h2>
				<p class="count">{$employees.length} team member{$employees.length !== 1 ? 's' : ''}</p>
			</div>
			<button class="btn-accent" onclick={() => (showForm = !showForm)}>
				{showForm ? 'Cancel' : '+ Add Employee'}
			</button>
		</div>

		{#if showForm}
			<form class="add-form" onsubmit={handleAdd}>
				<div class="form-row">
					<input placeholder="Full name" bind:value={name} />
					<input type="email" placeholder="Email address" bind:value={email} />
					<input placeholder="Role (e.g. Engineer)" bind:value={role} />
					<input type="number" placeholder="Monthly salary" min="0" step="0.01" bind:value={salary} />
					<button type="submit" class="btn-accent">Add</button>
				</div>
			</form>
		{/if}

		{#if $loading}
			<div class="empty">
				<p>Loading...</p>
			</div>
		{:else if $employees.length === 0}
			<div class="empty">
				<p>No employees yet</p>
				<p class="empty-sub">Add your first team member to get started</p>
			</div>
		{:else}
			<div class="table-wrap">
				<table>
					<thead>
						<tr>
							<th>Name</th>
							<th>Email</th>
							<th>Role</th>
							<th>Monthly Salary</th>
							<th>Added</th>
							<th></th>
						</tr>
					</thead>
					<tbody>
						{#each $employees as emp (emp.id)}
							{#if editingId === emp.id}
								<tr class="editing-row">
									<td><input class="edit-input" bind:value={editName} /></td>
									<td><input class="edit-input" type="email" bind:value={editEmail} /></td>
									<td><input class="edit-input" bind:value={editRole} /></td>
									<td><input class="edit-input" type="number" min="0" step="0.01" bind:value={editSalary} /></td>
									<td class="date-cell">{new Date(emp.added_at).toLocaleDateString()}</td>
									<td class="actions-cell">
										<button class="btn-save" onclick={saveEdit}>Save</button>
										<button class="btn-cancel" onclick={cancelEdit}>Cancel</button>
									</td>
								</tr>
							{:else}
								<tr>
									<td class="name-cell">{emp.name}</td>
									<td>{emp.email}</td>
									<td><span class="role-badge">{emp.role}</span></td>
									<td class="salary-cell">{formatCurrency(emp.monthly_salary)}</td>
									<td class="date-cell">{new Date(emp.added_at).toLocaleDateString()}</td>
									<td class="actions-cell">
										<button class="btn-edit" onclick={() => startEdit(emp)}>Edit</button>
										<button class="btn-remove" onclick={() => removeEmployee(emp.id)}>Remove</button>
									</td>
								</tr>
							{/if}
						{/each}
					</tbody>
					<tfoot>
						<tr>
							<td colspan="3" class="total-label">Monthly Payroll Total</td>
							<td class="total-amount">{formatCurrency($employees.reduce((sum, e) => sum + e.monthly_salary, 0))}</td>
							<td colspan="2"></td>
						</tr>
					</tfoot>
				</table>
			</div>
		{/if}
	</main>
</div>

<style>
	.dashboard {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1rem 2rem;
		border-bottom: 1px solid var(--border);
		background: var(--bg-card);
	}

	.header-left {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.logo-icon {
		width: 36px;
		height: 36px;
		background: var(--accent);
		border-radius: 10px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 1rem;
		font-weight: 700;
		color: white;
	}

	header h1 {
		font-size: 1.1rem;
		font-weight: 600;
	}

	.btn-ghost {
		background: transparent;
		color: var(--text-muted);
		border: 1px solid var(--border);
	}

	.btn-ghost:hover {
		color: var(--text);
		border-color: var(--text-muted);
	}

	main {
		flex: 1;
		max-width: 960px;
		width: 100%;
		margin: 0 auto;
		padding: 2rem;
	}

	.section-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1.5rem;
	}

	h2 {
		font-size: 1.25rem;
		font-weight: 600;
	}

	.count {
		color: var(--text-muted);
		font-size: 0.8rem;
		margin-top: 0.2rem;
	}

	.btn-accent {
		background: var(--accent);
		color: white;
	}

	.btn-accent:hover {
		background: var(--accent-hover);
	}

	.add-form {
		background: var(--bg-card);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 1rem;
		margin-bottom: 1.5rem;
	}

	.form-row {
		display: flex;
		gap: 0.75rem;
		align-items: center;
	}

	.form-row input {
		flex: 1;
	}

	.form-row button {
		flex-shrink: 0;
	}

	.empty {
		text-align: center;
		padding: 4rem 1rem;
		color: var(--text-muted);
	}

	.empty p:first-child {
		font-size: 1rem;
		font-weight: 500;
		color: var(--text);
	}

	.empty-sub {
		font-size: 0.85rem;
		margin-top: 0.4rem;
	}

	.table-wrap {
		background: var(--bg-card);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		overflow: hidden;
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th {
		text-align: left;
		padding: 0.75rem 1rem;
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--text-muted);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		border-bottom: 1px solid var(--border);
	}

	td {
		padding: 0.85rem 1rem;
		font-size: 0.875rem;
		border-bottom: 1px solid var(--border);
	}

	tr:last-child td {
		border-bottom: none;
	}

	.name-cell {
		font-weight: 500;
	}

	.date-cell {
		color: var(--text-muted);
	}

	.role-badge {
		background: rgba(108, 92, 231, 0.15);
		color: var(--accent);
		padding: 0.2rem 0.6rem;
		border-radius: 99px;
		font-size: 0.75rem;
		font-weight: 500;
	}

	.salary-cell {
		font-variant-numeric: tabular-nums;
		color: var(--success);
		font-weight: 500;
	}

	tfoot td {
		border-top: 1px solid var(--border);
		border-bottom: none;
		padding: 0.85rem 1rem;
		font-size: 0.875rem;
	}

	.total-label {
		font-weight: 600;
		text-align: right;
	}

	.total-amount {
		font-weight: 700;
		color: var(--success);
		font-variant-numeric: tabular-nums;
	}

	.actions-cell {
		display: flex;
		gap: 0.4rem;
		align-items: center;
	}

	.btn-edit {
		background: transparent;
		color: var(--text-muted);
		font-size: 0.8rem;
		padding: 0.3rem 0.6rem;
	}

	.btn-edit:hover {
		color: var(--accent);
	}

	.btn-remove {
		background: transparent;
		color: var(--text-muted);
		font-size: 0.8rem;
		padding: 0.3rem 0.6rem;
	}

	.btn-remove:hover {
		color: var(--danger);
	}

	.editing-row {
		background: rgba(108, 92, 231, 0.05);
	}

	.edit-input {
		width: 100%;
		padding: 0.4rem 0.6rem;
		font-size: 0.8rem;
	}

	.btn-save {
		background: var(--accent);
		color: white;
		font-size: 0.75rem;
		padding: 0.3rem 0.6rem;
	}

	.btn-save:hover {
		background: var(--accent-hover);
	}

	.btn-cancel {
		background: transparent;
		color: var(--text-muted);
		font-size: 0.75rem;
		padding: 0.3rem 0.6rem;
		border: 1px solid var(--border);
	}

	.btn-cancel:hover {
		color: var(--text);
	}

	@media (max-width: 640px) {
		.form-row {
			flex-direction: column;
		}

		main {
			padding: 1rem;
		}
	}
</style>
