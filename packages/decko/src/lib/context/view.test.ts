import { describe, expect, it, vi } from 'vitest'

import { Size, ViewContext } from './view.svelte.js'

const mocks = vi.hoisted(() => ({
	context: undefined as unknown
}))

vi.mock('svelte', () => ({
	createContext: () => [
		() => mocks.context,
		(value: unknown) => {
			mocks.context = value
			return value
		}
	]
}))

describe('Size', () => {
	it('should track dimensions, aspect ratio and emptiness', () => {
		const size = new Size()

		expect(size.width).toBe(0)
		expect(size.height).toBe(0)
		expect(size.isEmpty).toBe(true)
		expect(size.aspect).toBe(0)

		size.setSize(160, 90)

		expect(size.width).toBe(160)
		expect(size.height).toBe(90)
		expect(size.isEmpty).toBe(false)
		expect(size.aspect).toBeCloseTo(160 / 90)

		size.setSize(320)

		expect(size.width).toBe(320)
		expect(size.height).toBe(90)
	})
})

describe('ViewContext', () => {
	it('should create, store and retrieve the singleton context', () => {
		expect(ViewContext.get()).toBeUndefined()

		const ctx = ViewContext.create(1920, 1080)

		expect(ctx.slide).toMatchObject({ width: 1920, height: 1080 })
		expect(ctx.viewport).toMatchObject({ width: 1920, height: 1080 })
		expect(ctx.zoom).toBe(1)
		expect(ViewContext.get()).toBe(ctx)
	})

	it('should use provided options and fall back to defaults', () => {
		const ctx = new ViewContext(1920, 1080, {
			viewWidth: 960,
			viewHeight: 540,
			minZoom: 0.5,
			maxZoom: 2
		})

		expect(ctx.slide).toMatchObject({ width: 1920, height: 1080 })
		expect(ctx.viewport).toMatchObject({ width: 960, height: 540 })
		expect(ctx.minZoom).toBe(0.5)
		expect(ctx.maxZoom).toBe(2)

		const defaults = new ViewContext(1280, 720)

		expect(defaults.viewport).toMatchObject({ width: 1280, height: 720 })
		expect(defaults.minZoom).toBe(1)
		expect(defaults.maxZoom).toBe(3)
	})

	it('should compute the fit scale from the viewport and slide sizes', () => {
		const heightBound = new ViewContext(1000, 1000, { viewWidth: 1000, viewHeight: 500 })
		const widthBound = new ViewContext(1000, 1000, { viewWidth: 500, viewHeight: 1000 })

		expect(heightBound.fitScale).toBe(0.5)
		expect(widthBound.fitScale).toBe(0.5)
		expect(heightBound.effectiveScale).toBe(0.5)

		heightBound.zoom = 2

		expect(heightBound.effectiveScale).toBe(1)
		expect(heightBound.isZoomed).toBe(true)
	})

	it.each([
		['slide width', { viewWidth: 500, slideWidth: 0 }],
		['slide height', { viewHeight: 500, slideHeight: 0 }],
		['viewport width', { viewWidth: 0 }],
		['viewport height', { viewHeight: 0 }]
	])('should return zero fit scale when %s is invalid', (_, opts: Record<string, number>) => {
		const ctx = new ViewContext(opts.slideWidth ?? 1000, opts.slideHeight ?? 1000, {
			viewWidth: opts.viewWidth ?? 1000,
			viewHeight: opts.viewHeight ?? 1000
		})

		expect(ctx.fitScale).toBe(0)
	})

	it('should clamp zoom between min and max and report zoom state', () => {
		const ctx = new ViewContext(1000, 1000, { minZoom: 0.5, maxZoom: 2 })

		expect(ctx.isZoomed).toBe(true)

		ctx.zoom = 0

		expect(ctx.zoom).toBe(0.5)
		expect(ctx.isZoomed).toBe(false)

		ctx.zoom = 99

		expect(ctx.zoom).toBe(2)
		expect(ctx.isZoomed).toBe(true)
	})
})
