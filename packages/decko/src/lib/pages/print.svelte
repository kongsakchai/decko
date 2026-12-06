<script lang="ts">
	import { PreviewContainer } from '#lib/components/index.ts'
	import { usePrint } from '#lib/logic/use-print.svelte.js'

	import { setupDark, setupTheme } from '#lib/state/index.js'
	import type { SlideComponent, SlideData } from '#lib/types.js'

	interface Props {
		data: SlideData
		slide: SlideComponent
	}

	const { data, slide: Slide }: Props = $props()

	const setupPreview = () => {
		data.theme ??= 'default'
		data.dark ??= false
		setupTheme(data)
		setupDark(data)
	}

	setupPreview()

	let viewWidth = $state(0)

	const print = usePrint()
</script>

<main
	id="print-page"
	data-print-ready={print.ready}
	class="relative h-full w-full overflow-scroll bg-[#242424] transition-all dark:bg-black"
	bind:clientWidth={viewWidth}
>
	<PreviewContainer {viewWidth} scale={0.7}>
		<Slide page={1} step={999} showAll />
	</PreviewContainer>
</main>

<style>
	@media print {
		:global(body *) {
			visibility: hidden;
		}
		:global(html),
		:global(body) {
			margin: 0;
			padding: 0;
		}
		#print-page {
			overflow: visible !important;
		}
		:global(#preview-container) {
			zoom: 1 !important;
		}
		:global(section.slide *) {
			visibility: visible;
		}
		:global(section.slide) {
			visibility: visible;

			break-after: page;
			page-break-after: page;

			-webkit-print-color-adjust: exact;
			print-color-adjust: exact;

			&:last-child {
				break-after: auto;
				page-break-after: auto;
			}
		}
	}
</style>
