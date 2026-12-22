<script lang="ts">
	import { SlideContext } from '#lib/context/index.js'
	import type { SlideComponent } from '#lib/types.ts'
	import { onMount } from 'svelte'

	interface Props {
		slide?: SlideComponent
		scale?: number
	}

	let { slide: Slide, scale = 0.2 }: Props = $props()

	const slide = SlideContext.get()

	let viewWidth = $state(0)

	onMount(() => {
		const pages = document.querySelectorAll<HTMLElement>(`#overview-container section.slide`)
		for (let i = 0; i < pages.length; i++) {
			const node = pages.item(i)
			if (slide.page === i + 1) node.style.borderColor = 'var(--primary)'
			node.onclick = () => slide.goto(i + 1)
		}
	})
</script>

<div
	id="overview-container"
	class="fixed top-0 left-0 h-screen w-screen overflow-scroll bg-black/20 p-6 backdrop-blur-sm"
	bind:clientWidth={viewWidth}
>
	<div class="mx-auto grid w-fit grid-cols-4 gap-16" id="overview-layout" style:zoom={(viewWidth / 1280) * scale}>
		<Slide showAll page={1} step={1} />
	</div>
</div>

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
