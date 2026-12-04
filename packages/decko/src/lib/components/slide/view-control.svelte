<script lang="ts">
	import { scale } from 'svelte/transition'

	import { ViewContext } from '#lib/context/index.js'
	import { FullscreenIcon, NormalscreenIcon, ZoomIcon } from '#lib/icons/index.js'

	import Popover from '../popover.svelte'

	const view = ViewContext.get()

	let fullscreen = $state(false)

	function toggleFullScreen() {
		if (!document.fullscreenElement) {
			fullscreen = true
			document.documentElement.requestFullscreen()
		} else {
			fullscreen = false
			document.exitFullscreen()
		}
	}
</script>

<div class="menu">
	<button onclick={toggleFullScreen} title="fullscreen" class="menu-btn rounded-l-sm">
		{#if fullscreen}
			<span class="absolute top-0 left-0 h-full w-full content-center" transition:scale={{ opacity: 80 }}>
				<NormalscreenIcon />
			</span>
		{:else}
			<span class="absolute top-0 left-0 h-full w-full content-center" transition:scale={{ opacity: 80 }}>
				<FullscreenIcon />
			</span>
		{/if}
	</button>

	<div class=" border-border border-l"></div>

	<Popover
		title="zoom"
		triggerClass="menu-btn rounded-r-sm"
		contentClass="bg-card/90 text-card-foreground border-border rounded-md border p-2 px-4 bottom-4"
	>
		{#snippet trigger()}
			<ZoomIcon />
		{/snippet}

		{#snippet content()}
			<input type="range" class="w-40" min={view.minZoom} max={view.maxZoom} step="0.01" bind:value={view.zoom} />
			<span class="w-10 text-right text-sm">{Math.round(view.zoom * 100)}%</span>
		{/snippet}
	</Popover>
</div>
