<script lang="ts">
	import { goto } from '$app/navigation';
	import { user, logout } from '$lib/stores/auth';
	import { employees, loading, fetchEmployees } from '$lib/stores/employees';
	import {
		invoices,
		invoiceLoading,
		fetchInvoices,
		approveInvoice,
		rejectInvoice
	} from '$lib/stores/invoices';

	// Redirect if not logged in or not admin
	$effect(() => {
		const unsub = user.subscribe((val) => {
			if (!val) goto('/');
			else if (val.role !== 'admin') goto('/portal');
		});
		return unsub;
	});

	// Load data on mount
	$effect(() => {
		fetchEmployees();
		fetchInvoices();
	});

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
		<div class="header-right">
			<span class="user-name">{$user?.name}</span>
			<button class="btn-ghost" onclick={handleLogout}>Sign Out</button>
		</div>
	</header>

	<main>
		<!-- Team Members -->
		<section>
			<div class="section-header">
				<div>
					<h2>Team Members</h2>
					<p class="count">{$employees.length} employee{$employees.length !== 1 ? 's' : ''}</p>
				</div>
			</div>

			{#if $loading}
				<div class="empty"><p>Loading...</p></div>
			{:else if $employees.length === 0}
				<div class="empty">
					<p>No employees yet</p>
				</div>
			{:else}
				<div class="table-wrap">
					<table>
						<thead>
							<tr>
								<th>Name</th>
								<th>Email</th>
							</tr>
						</thead>
						<tbody>
							{#each $employees as emp (emp.id)}
								<tr>
									<td class="name-cell">{emp.name}</td>
									<td>{emp.email}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</section>

		<!-- Invoices -->
		<section>
			<div class="section-header">
				<div>
					<h2>Invoices</h2>
					<p class="count">{$invoices.length} invoice{$invoices.length !== 1 ? 's' : ''}</p>
				</div>
			</div>

			{#if $invoiceLoading}
				<div class="empty"><p>Loading...</p></div>
			{:else if $invoices.length === 0}
				<div class="empty">
					<p>No invoices submitted yet</p>
				</div>
			{:else}
				<div class="table-wrap">
					<table>
						<thead>
							<tr>
								<th>Employee</th>
								<th>Description</th>
								<th>Amount</th>
								<th>Date</th>
								<th>Status</th>
								<th></th>
							</tr>
						</thead>
						<tbody>
							{#each $invoices as inv (inv.id)}
								<tr>
									<td class="name-cell">{inv.employee_name ?? '—'}</td>
									<td>{inv.description}</td>
									<td class="amount-cell">{formatCurrency(inv.amount)}</td>
									<td class="date-cell">{inv.date}</td>
									<td>
										<span class="status-badge status-{inv.status}">{inv.status}</span>
									</td>
									<td class="actions-cell">
										{#if inv.status === 'pending'}
											<button class="btn-approve" onclick={() => approveInvoice(inv.id)}>Approve</button>
											<button class="btn-reject" onclick={() => rejectInvoice(inv.id)}>Reject</button>
										{/if}
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</section>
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

	.header-right {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.user-name {
		color: var(--text-muted);
		font-size: 0.85rem;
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

	section {
		margin-bottom: 2.5rem;
	}

	.section-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1rem;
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

	.empty {
		text-align: center;
		padding: 3rem 1rem;
		color: var(--text-muted);
	}

	.empty p:first-child {
		font-size: 1rem;
		font-weight: 500;
		color: var(--text);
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

	.amount-cell {
		font-variant-numeric: tabular-nums;
		color: var(--success);
		font-weight: 500;
	}

	.date-cell {
		color: var(--text-muted);
	}

	.status-badge {
		padding: 0.2rem 0.6rem;
		border-radius: 99px;
		font-size: 0.75rem;
		font-weight: 500;
		text-transform: capitalize;
	}

	.status-pending {
		background: rgba(243, 186, 47, 0.15);
		color: #f3ba2f;
	}

	.status-approved {
		background: rgba(46, 213, 115, 0.15);
		color: #2ed573;
	}

	.status-rejected {
		background: rgba(231, 76, 92, 0.15);
		color: var(--danger);
	}

	.actions-cell {
		display: flex;
		gap: 0.4rem;
		align-items: center;
	}

	.btn-approve {
		background: rgba(46, 213, 115, 0.15);
		color: #2ed573;
		font-size: 0.75rem;
		padding: 0.3rem 0.6rem;
		border: none;
		border-radius: var(--radius);
		cursor: pointer;
	}

	.btn-approve:hover {
		background: rgba(46, 213, 115, 0.25);
	}

	.btn-reject {
		background: rgba(231, 76, 92, 0.15);
		color: var(--danger);
		font-size: 0.75rem;
		padding: 0.3rem 0.6rem;
		border: none;
		border-radius: var(--radius);
		cursor: pointer;
	}

	.btn-reject:hover {
		background: rgba(231, 76, 92, 0.25);
	}

	@media (max-width: 640px) {
		main {
			padding: 1rem;
		}
	}
</style>
