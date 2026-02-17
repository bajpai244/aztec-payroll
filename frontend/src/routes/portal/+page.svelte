<script lang="ts">
	import { goto } from '$app/navigation';
	import { user, logout } from '$lib/stores/auth';
	import {
		invoices,
		invoiceLoading,
		fetchInvoices,
		createInvoice
	} from '$lib/stores/invoices';

	let showForm = $state(false);
	let amount = $state('');
	let description = $state('');
	let date = $state('');

	// Redirect if not logged in or not employee
	$effect(() => {
		const unsub = user.subscribe((val) => {
			if (!val) goto('/');
			else if (val.role !== 'employee') goto('/dashboard');
		});
		return unsub;
	});

	// Load invoices on mount
	$effect(() => {
		fetchInvoices();
	});

	async function handleCreate(e: Event) {
		e.preventDefault();
		const parsed = parseFloat(amount);
		if (!description || !date || isNaN(parsed) || parsed <= 0) return;
		await createInvoice(parsed, description, date);
		amount = '';
		description = '';
		date = '';
		showForm = false;
	}

	function formatCurrency(amt: number): string {
		return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amt);
	}

	function handleLogout() {
		logout();
		goto('/');
	}
</script>

<svelte:head>
	<title>Aztec Pay - Portal</title>
</svelte:head>

<div class="portal">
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
		<div class="section-header">
			<div>
				<h2>My Invoices</h2>
				<p class="count">{$invoices.length} invoice{$invoices.length !== 1 ? 's' : ''}</p>
			</div>
			<button class="btn-accent" onclick={() => (showForm = !showForm)}>
				{showForm ? 'Cancel' : '+ New Invoice'}
			</button>
		</div>

		{#if showForm}
			<form class="add-form" onsubmit={handleCreate}>
				<div class="form-row">
					<input type="number" placeholder="Amount" min="0" step="0.01" bind:value={amount} />
					<input placeholder="Description" bind:value={description} />
					<input type="date" bind:value={date} />
					<button type="submit" class="btn-accent">Submit</button>
				</div>
			</form>
		{/if}

		{#if $invoiceLoading}
			<div class="empty"><p>Loading...</p></div>
		{:else if $invoices.length === 0}
			<div class="empty">
				<p>No invoices yet</p>
				<p class="empty-sub">Submit your first invoice to get started</p>
			</div>
		{:else}
			<div class="table-wrap">
				<table>
					<thead>
						<tr>
							<th>Description</th>
							<th>Amount</th>
							<th>Date</th>
							<th>Status</th>
							<th>Submitted</th>
						</tr>
					</thead>
					<tbody>
						{#each $invoices as inv (inv.id)}
							<tr>
								<td>{inv.description}</td>
								<td class="amount-cell">{formatCurrency(inv.amount)}</td>
								<td class="date-cell">{inv.date}</td>
								<td>
									<span class="status-badge status-{inv.status}">{inv.status}</span>
								</td>
								<td class="date-cell">{new Date(inv.created_at).toLocaleDateString()}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</main>
</div>

<style>
	.portal {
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

	@media (max-width: 640px) {
		.form-row {
			flex-direction: column;
		}

		main {
			padding: 1rem;
		}
	}
</style>
