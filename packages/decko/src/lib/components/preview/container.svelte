<script lang="ts">
	import type { Snippet } from 'svelte'

	interface Props {
		children?: Snippet
	}

	let { children }: Props = $props()
</script>

<section
	style:zoom={0.3}
	id="preview-container"
	class="relative flex flex-col gap-1 overflow-hidden bg-black select-none"
>
	{@render children?.()}
</section>

<style lang="postcss">
	#preview-container :global(section.slide) {
		width: 1280px;
		height: fit-content;
		overflow: hidden;
		flex-shrink: 0;

		transform: translate(0, 0);

		& :global(.slide-layout) {
			min-height: 720px;
		}
	}
</style>
