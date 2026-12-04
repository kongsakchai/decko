// usePrint.svelte.ts
import { onMount } from 'svelte'
import { on } from 'svelte/events'

export function usePrint() {
	let ready = $state(false)

	onMount(() => {
		let cancelled = false
		const style = document.createElement('style')
		document.head.append(style)

		function updatePageSize() {
			const rules: string[] = []
			document.querySelectorAll<HTMLElement>('section.slide').forEach((s, i) => {
				const name = `page-${i + 1}`
				s.style.setProperty('page', name)
				rules.push(`@page ${name} { size: ${s.clientWidth}px ${s.clientHeight}px; margin: 0; }`)
			})
			style.textContent = rules.join('\n')
		}

		async function prepare() {
			try {
				document.querySelectorAll('img').forEach((img) => (img.loading = 'eager'))
				await document.fonts.ready
				await Promise.all(Array.from(document.images).map((img) => img.decode().catch(() => {})))
			} finally {
				if (!cancelled) {
					updatePageSize()
					ready = true
				}
			}
		}

		void prepare()
		const off = on(window, 'beforeprint', updatePageSize)

		return () => {
			cancelled = true
			off()
			style.remove()
		}
	})

	return {
		get ready() {
			return ready
		}
	}
}
