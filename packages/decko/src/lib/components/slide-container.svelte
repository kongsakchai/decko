<script lang="ts">
	import { twMerge } from 'tailwind-merge'

	import { ViewContext } from '#lib/context/index.js'
	import { useSlideZoom } from '#lib/logic/use-zoom.svelte.js'
	import { fontScaleState, slideScaleState } from '#lib/state/index.js'

	import type { Snippet } from 'svelte'

	interface Props {
		children?: Snippet
		outsizeZoom?: Snippet
		class?: string
	}

	let { children, class: className, outsizeZoom }: Props = $props()

	const view = ViewContext.get()

	const zoom = useSlideZoom(view)
</script>

<div
	id="slide-container"
	class={twMerge('relative inset-1/2 -translate-1/2 overflow-hidden', className)}
	class:rounded-xl={slideScaleState.current < 1}
	style:--font-scale={fontScaleState.current}
	style:width="{view.slide.width}px"
	style:height="{view.slide.height}px"
	style:scale={view.fitScale * slideScaleState.current}
	{@attach zoom.attachment}
>
	<div
		id="slide-zoom-layer"
		class="bg-background relative grid h-full w-full"
		style:scale={view.zoom}
		class:select-none={view.isZoomed}
		style:translate="{zoom.translateX}px {zoom.translateY}px"
	>
		{@render children?.()}
	</div>

	{@render outsizeZoom?.()}
</div>

<style lang="postcss">
	#slide-container {
		transition:
			background 300ms ease-in-out,
			color 300ms ease-in-out;
	}

	#slide-container :global(section.slide) {
		grid-area: 1/1;
	}
</style>
