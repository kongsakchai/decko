<script lang="ts">
	import { scale } from 'svelte/transition'

	import { FullscreenIcon, NormalscreenIcon, Overview, ZoomIcon } from '#lib/icons/index.js'

	import { OPEN_OVERVIEW } from '#lib/const.ts'
	import { onMount } from 'svelte'
	import { on } from 'svelte/events'
	import { EventContext, ViewContext } from '../context/index.js'
	import Popover from './popover.svelte'

	const view = ViewContext.get()
	const openOverview = EventContext.event(OPEN_OVERVIEW)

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

<div class="menu">
	<button onclick={toggleFullScreen} title="fullscreen" class="menu-btn">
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
		triggerClass="menu-btn"
		contentClass="bg-card flex text-card-foreground border-border rounded-md border p-2 px-4 gap-2 bottom-8"
	>
		{#snippet trigger()}
			<ZoomIcon />
		{/snippet}

		{#snippet content()}
			<input type="range" class="w-40" min={view.minZoom} max={view.maxZoom} step="0.01" bind:value={view.zoom} />
			<span class="w-10 text-right text-sm">{Math.round(view.zoom * 100)}%</span>
		{/snippet}
	</Popover>

	<div class=" divide-y"></div>

	<button onclick={() => openOverview()} title="overview" class="menu-btn">
		<Overview />
	</button>
</div>
