import { on } from 'svelte/events'

export function useSlideZoom(view: { zoom: number }) {
	let translateX = $state(0)
	let translateY = $state(0)

	const attachment = (node: HTMLElement) => {
		let dragStart: { x: number; y: number } | null = null

		// Read on demand: clientWidth/clientHeight aren't reactive, so a $derived would go stale on resize.
		const limit = () => ({
			x: (node.clientWidth * (view.zoom - 1)) / 2,
			y: (node.clientHeight * (view.zoom - 1)) / 2
		})

		function panTo(x: number, y: number) {
			const max = limit()
			translateX = clamp(x, -max.x, max.x)
			translateY = clamp(y, -max.y, max.y)
		}

		// At zoom 1 the limits are 0, so this also resets the pan.
		$effect(() => panTo(translateX, translateY))

		const cleanups = [
			on(node, 'pointerdown', onPointerdown),
			on(node, 'pointermove', onPointermove),
			on(node, 'pointerup', endDrag),
			on(node, 'pointercancel', endDrag),
			on(node, 'wheel', onWhell, { passive: false })
		]

		function endDrag() {
			dragStart = null
		}

		function onPointerdown(e: PointerEvent) {
			if (view.zoom === 1) return
			dragStart = { x: e.clientX - translateX, y: e.clientY - translateY }
			node.setPointerCapture(e.pointerId)
		}

		function onPointermove(e: PointerEvent) {
			if (dragStart) panTo(e.clientX - dragStart.x, e.clientY - dragStart.y)
		}

		function onWhell(e: WheelEvent) {
			if (e.ctrlKey) {
				e.preventDefault()
				view.zoom -= e.deltaY / 1000
			} else if (view.zoom !== 1) {
				e.preventDefault()
				panTo(translateX - e.deltaX, translateY - e.deltaY)
			}
		}

		return () => cleanups.forEach((off) => off())
	}

	return {
		get translateX() {
			return translateX
		},
		get translateY() {
			return translateY
		},
		zoomAttachment: attachment
	}
}

function clamp(val: number, min: number, max: number) {
	return Math.max(min, Math.min(max, val))
}
