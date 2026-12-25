<script lang="ts">
	import {
		Overview,
		SlideContainer,
		SlideContent,
		SlideProgress,
		SlideProvider,
		SlideToolbar
	} from '#lib/components/index.js'
	import { setupDark, setupTheme } from '#lib/state/index.js'
	import type { SlideComponent, SlideData } from '../types.js'

	interface Props {
		data: SlideData
		slide: SlideComponent
		width?: number
		height?: number
	}

	const { data, slide: Slide, width = 1280, height = 720 }: Props = $props()

	function setupSlide() {
		setupTheme(data)
		setupDark(data)
	}
	setupSlide()
</script>

<svelte:head>
	<title>{data.title}</title>
</svelte:head>

<main class="relative h-full w-full overflow-hidden bg-[#242424] transition-all dark:bg-black">
	<SlideProvider {data} {width} {height}>
		<SlideContainer>
			<SlideContent slide={Slide} />

			{#snippet outsizeZoom()}
				<SlideProgress />
			{/snippet}
		</SlideContainer>

		<SlideToolbar />

		<Overview slide={Slide} />
	</SlideProvider>
</main>