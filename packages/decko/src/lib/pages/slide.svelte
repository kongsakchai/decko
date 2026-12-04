<script lang="ts">
	import { setupTheme } from '#lib/state/index.js'

	import { Slide } from '#lib/components/index.js'
	import type { SlideComponent, SlideData } from '../types.js'

	interface Props {
		data: SlideData
		slide: SlideComponent
		width?: number
		height?: number
	}

	const { data, slide: SlideContent, width = 1280, height = 720 }: Props = $props()

	// svelte-ignore state_referenced_locally
	setupTheme(data)

	let viewWidth = $state(0)
	let viewHeight = $state(0)
</script>

<svelte:head>
	<title>{data.title}</title>
</svelte:head>

<main
	class="relative h-full w-full overflow-hidden bg-[#242424] transition-all dark:bg-black"
	bind:clientWidth={viewWidth}
	bind:clientHeight={viewHeight}
>
	<Slide.Provider {data} {width} {height} {viewWidth} {viewHeight}>
		<Slide.Container>
			<Slide.Content component={SlideContent} />
			<Slide.Progress />
		</Slide.Container>

		<Slide.Control>
			<Slide.Navigation />
			<Slide.ViewControl />
			<Slide.AppearanceSetting />
		</Slide.Control>
	</Slide.Provider>
</main>
