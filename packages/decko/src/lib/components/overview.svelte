<script lang="ts">
	import { OPEN_OVERVIEW } from '#lib/const.js'
	import { EventContext, SlideContext } from '#lib/context/index.js'
	import type { SlideComponent } from '#lib/types.js'
	import { fade } from 'svelte/transition'

	interface Props {
		slide?: SlideComponent
		scale?: number
	}

	let { slide: Slide, scale = 0.2 }: Props = $props()

	const slide = SlideContext.get()
	const events = EventContext.get()

	let div = $state<HTMLElement>()
	let open = $state(false)
	let viewWidth = $state(0)

	events.sub(OPEN_OVERVIEW, () => {
		open = true
	})

	$effect(() => {
		if (!open) return
		const pages = document.querySelectorAll<HTMLElement>(`#overview-container section.slide`)
		for (let i = 0; i < pages.length; i++) {
			const node = pages.item(i)
			if (slide.page === i + 1) {
				node.style.borderColor = 'var(--primary)'
				continue
			}

			node.onclick = () => {
				open = false
				slide.goto(i + 1)
			}
		}
	})
</script>

{#if open}
	<div
		bind:this={div}
		transition:fade={{ duration: 200 }}
		id="overview-container"
		class="fixed top-0 left-0 h-screen w-screen overflow-scroll bg-black/20 p-6 backdrop-blur-sm dark:bg-white/10"
		bind:clientWidth={viewWidth}
	>
		<div class="mx-auto grid w-fit grid-cols-4 gap-16" id="overview-layout" style:zoom={(viewWidth / 1280) * scale}>
			<Slide showAll page={1} step={1} />
		</div>
	</div>
{/if}

<style lang="postcss">
	#overview-layout :global(section.slide) {
		width: 1280px;
		height: 720px;
		border: 16px solid transparent;
		border-radius: 16px;
		transition: all 150ms ease-in-out;

		&:hover {
			border: 16px solid var(--primary);
		}
	}
</style>
