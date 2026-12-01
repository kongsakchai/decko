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
	return {
		node: { type: 'paragraph' },
		nodeAttrs: attrs,
		currentSlide: { startAt: 0, directive: directive ? { ...directive } : undefined },
		root: { type: 'root', children: [] },
		parents: [],
		parser: { slides: [{ startAt: 0 }], style: [], script: [], data: {}, global: {} }
	} as any
}

describe('stepExtension', () => {
	beforeEach(() => {
		mocks.compressToBase64.mockClear()
	})

	it('should keep attributes unchanged when there are no step attributes', () => {
		const ctx = createContext({ step: 2, class: 'box' })

		stepExtension(ctx)

		expect(ctx.nodeAttrs).toEqual({ step: 2, class: 'box' })
		expect(ctx.nodeAttrs.svelteExpression).toBeUndefined()
		expect(ctx.currentSlide.directive).toEqual({ step: 0 })
	})

	it('should add step classes and create the class expression', () => {
		const ctx = createContext({ 'step-1': 'active visible' })

		stepExtension(ctx)

		expect(ctx.currentSlide.directive).toEqual({ step: 1 })
		expect(ctx.nodeAttrs.class).toBe("{stepperClass('compressed',step)}")
	})

	it('should add and remove classes with step ranges', () => {
		const ctx = createContext({ 'step-1-3': 'active' })

		stepExtension(ctx)

		expect(ctx.currentSlide.directive).toEqual({ step: 3 })
		expect(ctx.nodeAttrs.class).toBe("{stepperClass('compressed',step)}")
	})

	it('should keep the highest step from attributes and directive state', () => {
		const ctx = createContext({ step: 5, 'step-1': 'active' }, { step: 7 })

		stepExtension(ctx)

		expect(ctx.currentSlide.directive).toEqual({ step: 7 })
	})

	it('should append the class expression to existing classes', () => {
		const ctx = createContext({ 'step-2': 'active', class: 'box' })
		ctx.nodeAttrs.svelteExpression = ['existing']

		stepExtension(ctx)

		expect(ctx.nodeAttrs.class).toBe("box {stepperClass('compressed',step)}")
		expect(ctx.nodeAttrs.svelteExpression).toEqual(['existing'])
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
		expect(ctx.nodeAttrs.class).toBe("{stepperClass('compressed',step)}")
	})

	it('should encode every matching step rule', () => {
		const ctx = createContext({ 'step-1': 'a', 'step-1-1': 'b' })

		stepExtension(ctx)

		expect(ctx.currentSlide.directive).toEqual({ step: 1 })
		expect(mocks.compressToBase64).toHaveBeenCalledWith(
			'[{"class":["a"],"active":1},{"class":["b"],"active":1,"inactive":1}]'
		)
	})

	it('should build hidden rules from empty step attributes', () => {
		const ctx = createContext({ 'step-1': ' ', 'step-3': '' })

		stepExtension(ctx)

		expect(ctx.currentSlide.directive).toEqual({ step: 0 })
		expect(ctx.nodeAttrs.class).toBe("{stepperClass('compressed',step)}")
		expect(mocks.compressToBase64).toHaveBeenCalledWith(
			'[{"class":["hidden"],"active":1,"inactive":3},{"class":["hidden"],"active":3}]'
		)
	})

	it('should build a single hidden rule when only one empty step exists', () => {
		const ctx = createContext({ 'step-2': ' ' })

		stepExtension(ctx)

		expect(ctx.currentSlide.directive).toEqual({ step: 0 })
		expect(mocks.compressToBase64).toHaveBeenCalledWith('[{"class":["hidden"],"active":2}]')
	})

	it('should include the range end in hidden rules', () => {
		const ctx = createContext({ 'step-1-4': '  ', 'step-2': ' ' })

		stepExtension(ctx)

		expect(mocks.compressToBase64).toHaveBeenCalledWith(
			'[{"class":["hidden"],"active":1,"inactive":2},{"class":["hidden"],"active":2,"inactive":4},{"class":["hidden"],"active":4}]'
		)
	})
})
