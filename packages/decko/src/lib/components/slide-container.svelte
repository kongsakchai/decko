<script lang="ts">
	import { twMerge } from 'tailwind-merge'

	import { ViewContext } from '#lib/context/index.js'
	import { useSlideZoom } from '#lib/logic/use-zoom.svelte.js'
	import { scaleState } from '#lib/state/index.js'

	import type { Snippet } from 'svelte'

	interface Props {
		children?: Snippet
		outsizeZoom?: Snippet
		class?: string
	}

	let { children, class: className, outsizeZoom }: Props = $props()

	const view = ViewContext.get()

	const zoom = useSlideZoom(view)

	let viewWidth = $state(0)
	let viewHeight = $state(0)

	$effect(() => {
		view.viewport.setSize(viewWidth, viewHeight)
	})
</script>

<div
	class="relative h-full w-full overflow-hidden"
	bind:clientWidth={viewWidth}
	bind:clientHeight={viewHeight}
>
	<div
		id="slide-container"
		class={twMerge('relative inset-1/2 -translate-1/2 overflow-hidden', className)}
		class:rounded-xl={scaleState.slide < 1}
		style:--font-scale={scaleState.font}
		style:width="{view.slide.width}px"
		style:height="{view.slide.height}px"
		style:scale={view.fitScale * scaleState.slide}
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