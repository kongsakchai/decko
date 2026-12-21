<script lang="ts">
	import { darkState } from '#lib/state/index.js'
	import type { Snippet } from 'svelte'
	interface Props {
		light?: Snippet
		dark?: Snippet
	}

	let { light, dark }: Props = $props()
</script>

{#if darkState.isDark}
	{@render dark?.()}
{:else}
	{@render light?.()}
{/if}
