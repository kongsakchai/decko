import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { usePrint } from './use-print.svelte.js'

const state = vi.hoisted(() => ({
	onMount: undefined as undefined | (() => void),
	windows: [] as Array<(e: any) => void>
}))

vi.mock('svelte', () => ({
	onMount: (fn: () => void) => {
		state.onMount = fn
	}
}))
vi.mock('svelte/events', () => ({
	on: vi.fn((_: unknown, type: string, handler: (e: any) => void) => {
		state.windows.push(handler)
		return vi.fn()
	})
}))

function createSlide(width: number, height: number) {
	const properties: Record<string, string> = {}
	return {
		clientWidth: width,
		clientHeight: height,
		properties,
		style: {
			setProperty: vi.fn((key: string, value: string) => {
				properties[key] = value
			})
		}
	}
}

function setupDocument(slides = [createSlide(1280, 720)]) {
	const style = { textContent: '', remove: vi.fn() }
	const images = [{ loading: 'lazy', decode: vi.fn(async () => {}) }]
	const document = {
		head: { append: vi.fn() },
		createElement: vi.fn(() => style),
		querySelectorAll: vi.fn((selector: string) => (selector === 'img' ? images : slides)),
		images,
		fonts: { ready: Promise.resolve() }
	}
	vi.stubGlobal('document', document)
	vi.stubGlobal('window', {})
	return { document, style, slides, images }
}

beforeEach(() => {
	state.onMount = undefined
	state.windows.length = 0
})

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('usePrint', () => {
	it('should prepare document and report ready', async () => {
		const { document, style, slides, images } = setupDocument()
		const print = usePrint()

		expect(print.ready).toBe(false)
		expect(state.onMount).toBeTypeOf('function')

		const cleanup = state.onMount?.() as unknown as () => void
		for (let i = 0; i < 10; i++) await Promise.resolve()

		expect(print.ready).toBe(true)
		expect(images[0].loading).toBe('eager')
		expect(images[0].decode).toHaveBeenCalled()
		expect(slides[0].style.setProperty).toHaveBeenCalledWith('page', 'page-1')
		expect(style.textContent).toContain('@page page-1 { size: 1280px 720px; margin: 0; }')
		expect(document.head.append).toHaveBeenCalledWith(style)

		state.windows[0]?.({})
		expect(slides[0].style.setProperty).toHaveBeenCalledTimes(2)

		cleanup()
		expect(style.remove).toHaveBeenCalled()
	})

	it('should update page size on beforeprint', async () => {
		const slides = [createSlide(1280, 720), createSlide(1920, 1080)]
		const { style } = setupDocument(slides)
		usePrint()
		const cleanup = state.onMount?.() as unknown as () => void
		for (let i = 0; i < 10; i++) await Promise.resolve()

		expect(style.textContent).toContain('@page page-1 { size: 1280px 720px; margin: 0; }')
		expect(style.textContent).toContain('@page page-2 { size: 1920px 1080px; margin: 0; }')

		state.windows[0]?.({})
		expect(slides[0].style.setProperty).toHaveBeenCalledWith('page', 'page-1')
		expect(slides[1].style.setProperty).toHaveBeenCalledWith('page', 'page-2')

		cleanup()
	})

	it('should ignore image decode failures', async () => {
		const slides = [createSlide(1280, 720)]
		const { images } = setupDocument(slides)
		images[0].decode.mockRejectedValueOnce(new Error('decode failed'))
		const print = usePrint()

		const cleanup = state.onMount?.() as unknown as () => void
		for (let i = 0; i < 10; i++) await Promise.resolve()
		await Promise.resolve()

		expect(print.ready).toBe(true)
		cleanup()
	})
})
