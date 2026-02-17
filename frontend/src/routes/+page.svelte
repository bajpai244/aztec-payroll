<script lang="ts">
	import { goto } from '$app/navigation';
	import { user, login } from '$lib/stores/auth';

	let tab = $state<'admin' | 'employee'>('admin');
	let email = $state('');
	let password = $state('');
	let remember = $state(false);
	let error = $state('');

	// If already logged in, redirect based on role
	$effect(() => {
		const unsub = user.subscribe((val) => {
			if (val) {
				goto(val.role === 'admin' ? '/dashboard' : '/portal');
			}
		});
		return unsub;
	});

	function switchTab(t: 'admin' | 'employee') {
		tab = t;
		email = '';
		password = '';
		error = '';
	}

	async function handleLogin(e: Event) {
		e.preventDefault();
		error = '';

		if (!email || !password) {
			error = 'Please fill in all fields';
			return;
		}

		const err = await login(email, password, remember);
		if (err) {
			error = err;
			return;
		}

		// Verify role matches selected tab
		const unsub = user.subscribe((val) => {
			if (val && val.role !== tab) {
				error = `This account is not an ${tab}. Please use the ${val.role === 'admin' ? 'Admin' : 'Employee'} tab.`;
				// Logout since wrong tab
				import('$lib/stores/auth').then((m) => m.logout());
			}
		});
		unsub();
	}
</script>

<svelte:head>
	<title>Aztec Pay - Login</title>
</svelte:head>

<div class="login-page">
	<div class="login-card">
		<div class="logo">
			<div class="logo-icon">A</div>
			<h1>Aztec Pay</h1>
			<p class="subtitle">Privacy-focused payroll</p>
		</div>

		<div class="tabs">
			<button class="tab" class:active={tab === 'admin'} onclick={() => switchTab('admin')}>
				Admin
			</button>
			<button class="tab" class:active={tab === 'employee'} onclick={() => switchTab('employee')}>
				Employee
			</button>
		</div>

		<form onsubmit={handleLogin}>
			<div class="field">
				<label for="email">Email</label>
				<input
					id="email"
					type="email"
					placeholder={tab === 'admin' ? 'admin@aztecpay.com' : 'john@aztecpay.com'}
					bind:value={email}
				/>
			</div>

			<div class="field">
				<label for="password">Password</label>
				<input
					id="password"
					type="password"
					placeholder="Enter password"
					bind:value={password}
				/>
			</div>

			<label class="remember">
				<input type="checkbox" bind:checked={remember} />
				Keep me signed in
			</label>

			{#if error}
				<div class="error">{error}</div>
			{/if}

			<button type="submit" class="btn-primary">
				Sign In as {tab === 'admin' ? 'Admin' : 'Employee'}
			</button>
		</form>
	</div>
</div>

<style>
	.login-page {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		padding: 1rem;
	}

	.login-card {
		background: var(--bg-card);
		border: 1px solid var(--border);
		border-radius: 12px;
		padding: 2.5rem;
		width: 100%;
		max-width: 400px;
	}

	.logo {
		text-align: center;
		margin-bottom: 1.5rem;
	}

	.logo-icon {
		width: 56px;
		height: 56px;
		background: var(--accent);
		border-radius: 14px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 1.5rem;
		font-weight: 700;
		margin-bottom: 0.75rem;
		color: white;
	}

	h1 {
		font-size: 1.5rem;
		font-weight: 700;
	}

	.subtitle {
		color: var(--text-muted);
		font-size: 0.875rem;
		margin-top: 0.25rem;
	}

	.tabs {
		display: flex;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		overflow: hidden;
		margin-bottom: 1.5rem;
	}

	.tab {
		flex: 1;
		padding: 0.6rem;
		font-size: 0.85rem;
		font-weight: 500;
		background: transparent;
		color: var(--text-muted);
		border: none;
		border-radius: 0;
		cursor: pointer;
		transition: all 0.15s ease;
	}

	.tab:first-child {
		border-right: 1px solid var(--border);
	}

	.tab.active {
		background: var(--accent);
		color: white;
	}

	.tab:not(.active):hover {
		color: var(--text);
		background: rgba(108, 92, 231, 0.08);
	}

	.field {
		margin-bottom: 1rem;
	}

	label {
		display: block;
		font-size: 0.8rem;
		font-weight: 500;
		color: var(--text-muted);
		margin-bottom: 0.4rem;
	}

	.remember {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8rem;
		color: var(--text-muted);
		cursor: pointer;
		margin-bottom: 1rem;
	}

	.remember input[type='checkbox'] {
		width: auto;
		accent-color: var(--accent);
		cursor: pointer;
	}

	.error {
		background: rgba(231, 76, 92, 0.1);
		border: 1px solid var(--danger);
		color: var(--danger);
		padding: 0.5rem 0.75rem;
		border-radius: var(--radius);
		font-size: 0.8rem;
		margin-bottom: 1rem;
	}

	.btn-primary {
		width: 100%;
		background: var(--accent);
		color: white;
		padding: 0.7rem;
		font-size: 0.9rem;
		margin-top: 0.5rem;
	}

	.btn-primary:hover {
		background: var(--accent-hover);
	}
</style>
