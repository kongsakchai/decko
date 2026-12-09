import { describe, expect, it, vi } from 'vitest'

import { ViewContext } from './view.svelte.js'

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

interface ViewOptions {
	width?: number
	height?: number
	viewportWidth?: number
	viewportHeight?: number
	zoom?: number
}

function createViewContext(opts: ViewOptions = {}): ViewContext {
	const ctx = new ViewContext(opts.width ?? 1280, opts.height ?? 720)
	ctx.viewportWidth = opts.viewportWidth ?? 1280
	ctx.viewportHeight = opts.viewportHeight ?? 720
	if (opts.zoom != null) ctx.zoom = opts.zoom
	return ctx
}

describe('ViewContext', () => {
	it('should create, store and retrieve the singleton context', () => {
		expect(ViewContext.get()).toBeUndefined()

		const ctx = ViewContext.create(1920, 1080)

		expect(ctx).toMatchObject({ width: 1920, height: 1080, zoom: 1 })
		expect(ViewContext.get()).toBe(ctx)
	})

	it('should compute the effective scale from zoom and scale', () => {
		const ctx = createViewContext({
			width: 1000,
			height: 1000,
			viewportWidth: 1000,
			viewportHeight: 500
		})

		expect(ctx.scale).toBe(0.5)
		expect(ctx.effectiveScale).toBe(0.5)

		ctx.zoom = 2

		expect(ctx.effectiveScale).toBe(1)
	})

	it('should clamp the zoom between min and max', () => {
		const ctx = createViewContext({ zoom: 0 })

		expect(ctx.zoom).toBe(1)

		ctx.zoom = 99

		expect(ctx.zoom).toBe(3)
	})

	it('should create a context with default values', () => {
		const ctx = createViewContext()

		expect(ctx.width).toBe(1280)
		expect(ctx.height).toBe(720)
		expect(ctx.viewportWidth).toBe(1280)
		expect(ctx.viewportHeight).toBe(720)
		expect(ctx.zoom).toBe(1)
		expect(ctx.scale).toBe(1)
	})

	it('should use provided values', () => {
		const ctx = createViewContext({
			width: 1920,
			height: 1080,
			viewportWidth: 960,
			viewportHeight: 540,
			zoom: 2
		})

		expect(ctx).toMatchObject({
			width: 1920,
			height: 1080,
			viewportWidth: 960,
			viewportHeight: 540,
			zoom: 2
		})
		expect(ctx.scale).toBe(0.5)
	})

	it('should fall back to defaults for missing values', () => {
		const ctx = createViewContext({ zoom: 2 })

		expect(ctx.width).toBe(1280)
		expect(ctx.height).toBe(720)
		expect(ctx.viewportWidth).toBe(1280)
		expect(ctx.viewportHeight).toBe(720)
		expect(ctx.zoom).toBe(2)
	})

	it('should scale to fit the viewport height', () => {
		const ctx = createViewContext({
			width: 1000,
			height: 1000,
			viewportWidth: 1000,
			viewportHeight: 500
		})

		expect(ctx.scale).toBe(0.5)
	})

	it('should scale to fit the viewport width', () => {
		const ctx = createViewContext({
			width: 1000,
			height: 1000,
			viewportWidth: 500,
			viewportHeight: 500
		})

		expect(ctx.scale).toBe(0.5)
	})

	it.each([
		['width', { width: -1 }],
		['height', { height: -1 }],
		['viewport width', { viewportWidth: -1 }],
		['viewport height', { viewportHeight: -1 }]
	])('should return zero scale when %s is invalid', (_, source) => {
		const ctx = createViewContext(source)

		expect(ctx.scale).toBe(0)
	})
})
