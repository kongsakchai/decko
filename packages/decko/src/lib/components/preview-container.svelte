<script lang="ts">
	import { type Snippet } from 'svelte'

	interface Props {
		children?: Snippet
		viewWidth?: number
		scale?: number
	}

	let { children, viewWidth = 1280, scale = 1 }: Props = $props()
</script>

<div id="preview-container" style:zoom={(viewWidth / 1280) * scale} class="relative mx-auto flex w-fit flex-col gap-1">
	{@render children?.()}
</div>

<style lang="postcss">
	#preview-container :global(section.slide) {
		flex-shrink: 0;
		width: 1280px;
		& :global(.slide-layout) {
			min-height: 720px;
		}
	}
</style>
