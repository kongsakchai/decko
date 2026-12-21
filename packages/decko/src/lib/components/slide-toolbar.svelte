<script lang="ts">
	import { onMount } from 'svelte'
	import { on } from 'svelte/events'
	import { SlideContext, ViewContext } from '../context/index.js'
	import Appearance from './appearance.svelte'
	import Navigation from './navigation.svelte'
	import ViewControl from './view-control.svelte'

	const slide = SlideContext.get()
	const view = ViewContext.get()

	let fullscreen = $state(false)

	onMount(() => {
		const off = on(window, 'fullscreenchange', () => {
			fullscreen = document.fullscreenElement != null
		})

		return () => {
			off()
		}
	})

	async function toggleFullScreen() {
		if (!document.fullscreenElement) {
			await document.documentElement.requestFullscreen()
		} else {
			await document.exitFullscreen()
		}
	}
</script>

<div class="ui fixed bottom-0 left-0 flex gap-4 p-6 opacity-0 hover:opacity-100 has-[:popover-open]:opacity-100">
	<Navigation
		previous={() => slide.previous()}
		next={() => slide.next()}
		page={slide.page}
		totalPage={slide.totalPage}
	/>

	<ViewControl
		{fullscreen}
		onFullscreen={toggleFullScreen}
		bind:zoom={view.zoom}
		maxZoom={view.maxZoom}
		minZoom={view.minZoom}
	/>

	<Appearance />
</div>
