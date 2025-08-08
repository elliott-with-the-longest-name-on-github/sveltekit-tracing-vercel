<script lang="ts">
	let { children } = $props();
</script>

<svelte:boundary>
	{@render children()}

	{#snippet pending()}
		<div>Loading...</div>
	{/snippet}
</svelte:boundary>
