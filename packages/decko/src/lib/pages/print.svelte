<script lang="ts">
	import { usePrint } from '@/logic/use-print.svelte'

	import { Preview } from '@/components/index.js'
	import { setupTheme } from '@/state/index.js'
	import type { SlideComponent, SlideData } from '@/types.js'

	interface Props {
		data: SlideData
		slide: SlideComponent
		pdfPath?: string
	}

	const { data, slide: SlideContent, pdfPath }: Props = $props()

	// svelte-ignore state_referenced_locally
	setupTheme(data)

	let viewWidth = $state(0)

	const print = usePrint()
</script>

<main
	id="print-page"
	data-print-ready={print.ready}
	class="relative h-full w-full overflow-scroll bg-[#242424] transition-all dark:bg-black"
	bind:clientWidth={viewWidth}
>
	<Preview.Container {viewWidth} scale={0.7}>
		<Preview.Content component={SlideContent} />
	</Preview.Container>
	<Preview.Control pdfEndpoint={pdfPath} />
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
