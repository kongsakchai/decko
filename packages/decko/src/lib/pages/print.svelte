<script lang="ts">
	import { PreviewContainer } from '#lib/components/index.js'
	import PrintToolbar from '#lib/components/print-toolbar.svelte'
	import { isBrowser } from '#lib/logic/browser.js'
	import { usePrint } from '#lib/logic/use-print.svelte.js'

	import { darkState, setupDark, setupTheme, themeState } from '#lib/state/index.js'
	import type { PrintAPIRequest, SlideComponent, SlideData } from '#lib/types.js'
	interface Props {
		data: SlideData
		slide: SlideComponent
		printAPI?: string
	}

	const { data, slide: Slide, printAPI }: Props = $props()

	const setupPreview = () => {
		if (isBrowser()) {
			const url = new URL(window.location.href)
			data.theme = url.searchParams.get('theme') ?? data.theme
			data.dark = (url.searchParams.get('dark') ?? data.dark) === 'true'
		}

		data.theme ??= 'default'
		data.dark ??= false
		setupTheme(data)
		setupDark(data)
	}

	setupPreview()

	let viewWidth = $state(0)
	let printing = $state(false)

	const print = usePrint()

	async function onPrint() {
		if (!printAPI || printing) return

		const body: PrintAPIRequest = {
			slide: window.location.pathname,
			dark: darkState.isDark,
			theme: themeState.current
		}

		printing = true

		try {
			const resp = await fetch(printAPI, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(body)
			})

			if (!resp.ok) {
				alert(await resp.text())
				return
			}

			const blob = await resp.blob()
			downloadBlob(blob, `${data.title ?? 'decko'}.pdf`)
		} catch (e) {
			alert(e instanceof Error ? e.message : String(e))
		} finally {
			printing = false
		}
	}

	function downloadBlob(blob: Blob, filename: string) {
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = filename
		document.body.appendChild(a)
		a.click()
		a.remove()
		setTimeout(() => URL.revokeObjectURL(url), 1000)
	}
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

	<PrintToolbar {onPrint} />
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
