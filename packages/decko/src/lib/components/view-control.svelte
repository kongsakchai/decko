<script lang="ts">
	import { scale } from 'svelte/transition'

	import { FullscreenIcon, NormalscreenIcon, ZoomIcon } from '#lib/icons/index.js'

	import Popover from './popover.svelte'

	interface Props {
		fullscreen: boolean
		onFullscreen?: () => void
		minZoom: number
		maxZoom: number
		zoom: number
	}

	let { fullscreen, onFullscreen, zoom = $bindable(1), minZoom, maxZoom }: Props = $props()
</script>

<div class="menu">
	<button onclick={() => onFullscreen?.()} title="fullscreen" class="menu-btn">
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
			<input type="range" class="w-40" min={minZoom} max={maxZoom} step="0.01" bind:value={zoom} />
			<span class="w-10 text-right text-sm">{Math.round(zoom * 100)}%</span>
		{/snippet}
	</Popover>
</div>
