<script lang="ts">
	import { ViewContext } from '@/context/index.js'
	import { useSlideZoom } from '@/logic/use-zoom.svelte'
	import { fontScaleState, slideScaleState } from '@/state/index.js'

	import type { Snippet } from 'svelte'

	interface Props {
		children?: Snippet
	}

	let { children }: Props = $props()

	const view = ViewContext.get()

	const zoom = useSlideZoom(view)
</script>

<section
	id="slide-backdrop"
	class="relative h-full w-full overflow-hidden bg-[#242424] transition-all dark:bg-black"
	bind:clientWidth={view.viewportWidth}
	bind:clientHeight={view.viewportHeight}
>
	<section
		id="slide-layout"
		class="relative top-1/2 left-1/2 origin-center -translate-1/2 overflow-hidden"
		class:rounded-xl={slideScaleState.current < 1}
		style:width="{view.width}px"
		style:height="{view.height}px"
		style:scale={view.scale * slideScaleState.current}
		{@attach zoom.zoomAttachment}
	>
		<!-- container -->
		<section
			id="slide-container"
			class="bg-background relative grid h-full w-full overflow-hidden"
			style:--font-scale={fontScaleState.current}
			style:scale={view.zoom}
			class:select-none={view.zoom > 1}
			style:translate="{zoom.translateX}px {zoom.translateY}px"
		>
			{@render children?.()}
		</section>
	</section>
</section>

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
