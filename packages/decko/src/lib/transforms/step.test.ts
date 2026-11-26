import type { Directive } from '@deckomd/parser'

import { beforeEach, describe, expect, it, vi } from 'vitest'

import { stepExtension } from './step.js'

const mocks = vi.hoisted(() => ({
	compressToBase64: vi.fn(() => 'compressed')
}))

vi.mock('lz-string', () => ({
	default: { compressToBase64: mocks.compressToBase64 }
}))

function createContext(attrs: Directive, directive?: Directive) {
	const currentSlide: Directive = directive ? { directive } : {}

	return {
		node: { type: 'paragraph' },
		attrs,
		currentSlide,
		root: { type: 'root', children: [] },
		parents: [],
		slideCtx: { slides: [{ breakIndex: 0 }], style: [], script: [], data: {}, global: {} }
	} as any
}

describe('stepExtension', () => {
	beforeEach(() => {
		mocks.compressToBase64.mockClear()
	})

	it('should keep attributes unchanged when there are no step attributes', () => {
		const ctx = createContext({ step: 2, class: 'box' })

		stepExtension(ctx)

		expect(ctx.attrs).toEqual({ step: 2, class: 'box' })
		expect(ctx.attrs.svelteExpression).toBeUndefined()
		expect(ctx.currentSlide.directive).toEqual({ step: 0 })
	})

	it('should add step classes and create the class expression', () => {
		const ctx = createContext({ 'step-1': 'active visible' })

		stepExtension(ctx)

		expect(ctx.currentSlide.directive).toEqual({ step: 1 })
		expect(ctx.attrs.class).toBe("{stepperClass('compressed',step)}")
	})

	it('should add and remove classes with step ranges', () => {
		const ctx = createContext({ 'step-1-3': 'active' })

		stepExtension(ctx)

		expect(ctx.currentSlide.directive).toEqual({ step: 3 })
		expect(ctx.attrs.class).toBe("{stepperClass('compressed',step)}")
	})

	it('should keep the highest step from attributes and directive state', () => {
		const ctx = createContext({ step: 5, 'step-1': 'active' }, { step: 7 })

		stepExtension(ctx)

		expect(ctx.currentSlide.directive).toEqual({ step: 7 })
	})

	it('should append the class expression to existing classes', () => {
		const ctx = createContext({ 'step-2': 'active', class: 'box' })
		ctx.attrs.svelteExpression = ['existing']

		stepExtension(ctx)

		expect(ctx.attrs.class).toBe("box {stepperClass('compressed',step)}")
		expect(ctx.attrs.svelteExpression).toEqual(['existing'])
	})

	it('should ignore invalid step attributes', () => {
		const ctx = createContext({
			step: '2',
			'step-1': 10,
			'step-2': ' ',
			'step-3': 'active',
			'not-a-step': 'active'
		})

		stepExtension(ctx)

		expect(ctx.currentSlide.directive).toEqual({ step: 3 })
		expect(ctx.attrs.class).toBe("{stepperClass('compressed',step)}")
	})

	it('should encode every matching step rule', () => {
		const ctx = createContext({ 'step-1': 'a', 'step-1-1': 'b' })

		stepExtension(ctx)

		expect(ctx.currentSlide.directive).toEqual({ step: 1 })
		expect(mocks.compressToBase64).toHaveBeenCalledWith(
			'[{"class":["a"],"active":1},{"class":["b"],"active":1,"inactive":1}]'
		)
	})
})
