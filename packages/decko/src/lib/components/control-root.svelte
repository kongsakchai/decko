<script lang="ts">
	import type { Snippet } from 'svelte'
	import { twMerge } from 'tailwind-merge'

	interface Props {
		glass?: boolean
		class?: string
		children?: Snippet
	}

	let { class: className, children, glass }: Props = $props()
</script>

<div class={twMerge('control', className)} class:glass>
	{@render children?.()}
</div>

<style>
	.control :global(.menu) {
		display: flex;
		gap: 0.125rem;
		padding: 0.125rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background-color: rgb(from var(--card) r g b);
		color: var(--card-foreground);
		box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25);
	}

	.control:global(.glass .menu) {
		background-color: rgb(from var(--card) r g b / 0.6);
		border-color: rgb(from var(--border) r g b / 0.6);
		backdrop-filter: blur(8px);
	}

	.control :global(.menu-btn) {
		position: relative;
		width: 2.125rem;
		height: 2.125rem;
		appearance: none;
		align-content: center;
		overflow: hidden;
		border-radius: var(--radius-md);

		&:hover {
			background-color: rgb(from var(--accent) r g b);
			color: var(--accent-foreground);
		}

		&:active {
			/* transform: scale(0.9); */
			scale: 0.9;
		}
	}
</style>
