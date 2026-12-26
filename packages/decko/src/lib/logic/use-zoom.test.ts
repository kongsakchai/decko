import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useSlideZoom } from './use-zoom.svelte.js'

const listeners = vi.hoisted(() => new Map<string, (e: any) => void>())
const offs = vi.hoisted(() => [] as Array<ReturnType<typeof vi.fn>>)

vi.mock('svelte/events', () => ({
	on: vi.fn((_: unknown, type: string, handler: (e: any) => void) => {
		listeners.set(type, handler)
		const off = vi.fn()
		offs.push(off)
		return off
	})
}))

function createNode() {
	return {
		clientWidth: 100,
		clientHeight: 50,
		setPointerCapture: vi.fn()
	} as unknown as HTMLElement
}

function pointerEvent(props: Record<string, unknown>) {
	return { clientX: 0, clientY: 0, pointerId: 1, preventDefault: vi.fn(), ...props } as any
}

describe('useSlideZoom', () => {
	beforeEach(() => {
		listeners.clear()
		offs.length = 0
	})

	it('should pan while dragging only when zoomed', () => {
		const view = { zoom: 1 }
		const zoom = useSlideZoom(view)
		const node = createNode()
		const cleanup = zoom.attachment(node)!

		listeners.get('pointerdown')!(pointerEvent({ clientX: 10, clientY: 10 }))
		listeners.get('pointermove')!(pointerEvent({ clientX: 40, clientY: 30 }))

		expect(node.setPointerCapture).not.toHaveBeenCalled()
		expect(zoom.translateX).toBe(0)
		expect(zoom.translateY).toBe(0)

		view.zoom = 2
		listeners.get('pointerdown')!(pointerEvent({ clientX: 10, clientY: 10 }))
		listeners.get('pointermove')!(pointerEvent({ clientX: 40, clientY: 30 }))

		expect(node.setPointerCapture).toHaveBeenCalledWith(1)
		expect(zoom.translateX).toBe(30)
		expect(zoom.translateY).toBe(20)

		listeners.get('pointermove')!(pointerEvent({ clientX: 1000, clientY: 1000 }))

		expect(zoom.translateX).toBe(50)
		expect(zoom.translateY).toBe(25)

		listeners.get('pointerup')!(pointerEvent({}))
		listeners.get('pointermove')!(pointerEvent({ clientX: 0, clientY: 0 }))

		expect(zoom.translateX).toBe(50)
		expect(zoom.translateY).toBe(25)

		cleanup()
		expect(offs.every((off) => off.mock.calls.length === 1)).toBe(true)
	})

	it('should zoom with ctrl+wheel', () => {
		const view = { zoom: 1 }
		const zoom = useSlideZoom(view)
		const cleanup = zoom.attachment(createNode())!
		const event = pointerEvent({ ctrlKey: true, deltaY: -1000 })

		listeners.get('wheel')!(event)

		expect(event.preventDefault).toHaveBeenCalled()
		expect(view.zoom).toBe(2)

		const out = pointerEvent({ ctrlKey: true, deltaY: 1000 })
		listeners.get('wheel')!(out)

		expect(out.preventDefault).toHaveBeenCalled()
		expect(view.zoom).toBe(1)

		cleanup()
	})

	it('should pan with wheel when zoomed and ignore wheel at default zoom', () => {
		const view = { zoom: 1 }
		const zoom = useSlideZoom(view)
		const cleanup = zoom.attachment(createNode())!

		const idle = pointerEvent({ ctrlKey: false, deltaX: 10, deltaY: 10 })
		listeners.get('wheel')!(idle)

		expect(idle.preventDefault).not.toHaveBeenCalled()
		expect(zoom.translateX).toBe(0)

		view.zoom = 2
		const pan = pointerEvent({ ctrlKey: false, deltaX: -20, deltaY: 10 })
		listeners.get('wheel')!(pan)

		expect(pan.preventDefault).toHaveBeenCalled()
		expect(zoom.translateX).toBe(20)
		expect(zoom.translateY).toBe(-10)

		listeners.get('pointercancel')!(pointerEvent({}))
		listeners.get('wheel')!(pointerEvent({ ctrlKey: false, deltaX: -1000, deltaY: -1000 }))

		expect(zoom.translateX).toBe(50)
		expect(zoom.translateY).toBe(25)

		cleanup()
	})
})
