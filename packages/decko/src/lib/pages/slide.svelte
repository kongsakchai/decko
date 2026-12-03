<script lang="ts">
	import { untrack } from 'svelte'

	import { setupTheme } from '@/state/index.js'

	import { Slide } from '@/components/index.js'
	import type { SlideComponent, SlideData } from '../types.js'

	interface Props {
		data: SlideData
		slide: SlideComponent
		width?: number
		height?: number
	}

	const { data, slide: SlideContent, width = 1280, height = 720 }: Props = $props()

	setupTheme(untrack(() => data))
</script>

<svelte:head>
	<title>{data.title}</title>
</svelte:head>

<main class="relative h-full w-full">
	<Slide.Provider {data} {width} {height}>
		<Slide.Container>
			<!-- <Slide.ZoomContainer> -->
			<Slide.Content component={SlideContent} />
			<!-- </Slide.ZoomContainer> -->

			<Slide.Progress />
		</Slide.Container>

		<Slide.Control>
			<Slide.Navigation />
			<Slide.ViewControl />
			<Slide.AppearanceSetting />
		</Slide.Control>
	</Slide.Provider>
</main>
