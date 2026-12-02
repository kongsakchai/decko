export function useSlideZoom(view: { zoom: number }) {
	let translateX = $state(0)
	let translateY = $state(0)

	$effect(() => {
		if (view.zoom == 1) {
			translateX = 0
			translateY = 0
		}
	})

	const zoomAttachment = (node: HTMLElement) => {
		let isDragging = false

		let startX = 0
		let startY = 0

		const layoutLimit = $derived.by(() => {
			return {
				x: ((node?.clientWidth || 0) * (view.zoom - 1)) / 2,
				y: ((node?.clientHeight || 0) * (view.zoom - 1)) / 2
			}
		})

		function onPointerdown(e: PointerEvent) {
			if (view.zoom == 1) return
			isDragging = true
			startX = e.clientX - translateX
			startY = e.clientY - translateY

			console.log({ zoom: view.zoom, startX, startY, isDragging })
		}

		function onPointermove(e: PointerEvent) {
			if (!isDragging) return

			translateX = clamp(e.clientX - startX, -layoutLimit.x, layoutLimit.x)
			translateY = clamp(e.clientY - startY, -layoutLimit.y, layoutLimit.y)

			console.log({ translateX, translateY, isDragging })
		}

		function onPointerup() {
			isDragging = false
			console.log({ isDragging })
		}

		function onWheel(e: WheelEvent) {
			if (e.ctrlKey) {
				e.preventDefault()
				view.zoom = view.zoom - e.deltaY / 100
			} else if (view.zoom != 1) {
				e.preventDefault()
				translateX = clamp(translateX - e.deltaX, -layoutLimit.x, layoutLimit.x)
				translateY = clamp(translateY - e.deltaY, -layoutLimit.y, layoutLimit.y)
			}
		}

		node.addEventListener('pointerdown', onPointerdown)
		node.addEventListener('pointermove', onPointermove)
		node.addEventListener('pointerup', onPointerup)
		node.addEventListener('pointerleave', onPointerup)
		node.addEventListener('wheel', onWheel)

		return () => {
			node.removeEventListener('pointerdown', onPointerdown)
			node.removeEventListener('pointermove', onPointermove)
			node.removeEventListener('pointerleave', onPointerup)
			node.removeEventListener('wheel', onWheel)
		}
	}

	return {
		get translateX() {
			return translateX
		},
		get translateY() {
			return translateY
		},
		zoomAttachment
	}
}

function clamp(val: number, min: number, max: number) {
	return Math.max(min, Math.min(max, val))
}
