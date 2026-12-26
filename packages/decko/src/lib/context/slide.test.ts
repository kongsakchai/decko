import { afterEach, describe, expect, it, vi } from 'vitest'

import type { SlideContext } from './slide.svelte.js'
import { Action, SlideContext as SlideContextClass } from './slide.svelte.js'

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

function createSlide() {
	return {
		title: 'Test',
		pages: [{ page: 1, step: 2 }, { page: 2, step: 4 }, { page: 3 }]
	}
}

function createContext(): SlideContext {
	return new SlideContextClass(createSlide())
}

describe('SlideContext', () => {
	afterEach(() => {
		vi.unstubAllGlobals()
	})

	it('should create and expose the singleton context', () => {
		const slide = createSlide()

		expect(SlideContextClass.get()).toBeUndefined()

		const ctx = SlideContextClass.create(slide)

		expect(ctx).toMatchObject({ page: 1, step: 0, action: Action.NEXT })
		expect(SlideContextClass.get()).toBe(ctx)
	})

	it('should jump to the page in the location hash when present', () => {
		const hash = { slice: vi.fn(() => '2') }
		vi.stubGlobal('window', { location: { hash } })
		vi.stubGlobal('document', {})
		vi.stubGlobal('navigation', { navigate: vi.fn() })

		const ctx = new SlideContextClass(createSlide())

		expect(ctx.page).toBe(2)
		expect(hash.slice).toHaveBeenCalledWith(1)
	})

	it('should stay on page one when the location hash is empty', () => {
		vi.stubGlobal('window', { location: { hash: '' } })
		vi.stubGlobal('document', {})
		vi.stubGlobal('navigation', { navigate: vi.fn() })

		const ctx = new SlideContextClass(createSlide())

		expect(ctx.page).toBe(1)
	})

	it('should ignore a location hash that is not a number', () => {
		vi.stubGlobal('window', { location: { hash: '#intro' } })
		vi.stubGlobal('document', {})
		vi.stubGlobal('navigation', { navigate: vi.fn() })

		const ctx = new SlideContextClass(createSlide())

		expect(ctx.page).toBe(1)
	})

	it('should create a context with default values', () => {
		const ctx = createContext()

		expect(ctx.data.title).toBe('Test')
		expect(ctx.page).toBe(1)
		expect(ctx.step).toBe(0)
		expect(ctx.action).toBe(Action.NEXT)
		expect(ctx.totalPage).toBe(3)
		expect(ctx.pageStep()).toBe(2)
	})

	it('should return the step of a page', () => {
		const ctx = createContext()

		expect(ctx.pageStep()).toBe(2)
		expect(ctx.pageStep(2)).toBe(4)
		expect(ctx.pageStep(3)).toBe(0)
		expect(ctx.pageStep(0)).toBe(0)
		expect(ctx.pageStep(4)).toBe(0)
	})

	it('should return the note of a page', () => {
		const ctx = new SlideContextClass({
			title: 'Test',
			pages: [{ page: 1, note: 'first note' }, { page: 2 }]
		})

		expect(ctx.note()).toBe('first note')
		expect(ctx.note(2)).toBe('')
		expect(ctx.note(0)).toBe('')
		expect(ctx.note(3)).toBe('')
	})

	it('should clamp values and set the action on goto', () => {
		const ctx = createContext()

		ctx.goto(2, 4)
		ctx.goto(0, -1)
		expect(ctx.page).toBe(1)
		expect(ctx.step).toBe(0)
		expect(ctx.action).toBe(Action.JUMP)

		ctx.goto(2, 99, Action.NEXT)
		expect(ctx.page).toBe(2)
		expect(ctx.step).toBe(4)
		expect(ctx.action).toBe(Action.NEXT)

		ctx.goto(99, 99, Action.PREVIOUS)
		expect(ctx.page).toBe(3)
		expect(ctx.step).toBe(0)
		expect(ctx.action).toBe(Action.PREVIOUS)
	})

	it('should not change when goto receives the current page and step', () => {
		const ctx = createContext()

		ctx.goto(2, 4, Action.NEXT)
		ctx.goto(2, 4, Action.PREVIOUS)

		expect(ctx.page).toBe(2)
		expect(ctx.step).toBe(4)
		expect(ctx.action).toBe(Action.NEXT)
	})

	it('should use default step and action on goto', () => {
		const ctx = createContext()

		ctx.goto(2)

		expect(ctx.page).toBe(2)
		expect(ctx.step).toBe(0)
		expect(ctx.action).toBe(Action.JUMP)
	})

	it('should move to the next step and page', () => {
		const ctx = createContext()

		ctx.next()
		expect(ctx.page).toBe(1)
		expect(ctx.step).toBe(1)
		expect(ctx.action).toBe(Action.NEXT)

		ctx.next()
		expect(ctx.page).toBe(1)
		expect(ctx.step).toBe(2)
		expect(ctx.action).toBe(Action.NEXT)

		ctx.next()
		expect(ctx.page).toBe(2)
		expect(ctx.step).toBe(0)
		expect(ctx.action).toBe(Action.NEXT_PAGE)
	})

	it('should not move next from the last page', () => {
		const ctx = createContext()

		ctx.goto(3, 0)
		ctx.next()

		expect(ctx.page).toBe(3)
		expect(ctx.step).toBe(0)
		expect(ctx.action).toBe(Action.JUMP)
	})

	it('should move to the previous step and page', () => {
		const ctx = createContext()

		ctx.goto(3, 0)
		ctx.previous()
		expect(ctx.page).toBe(2)
		expect(ctx.step).toBe(4)
		expect(ctx.action).toBe(Action.PREV_PAGE)

		ctx.previous()
		expect(ctx.page).toBe(2)
		expect(ctx.step).toBe(3)
		expect(ctx.action).toBe(Action.PREVIOUS)
	})

	it('should not move previous from the first page', () => {
		const ctx = createContext()

		ctx.previous()

		expect(ctx.page).toBe(1)
		expect(ctx.step).toBe(0)
		expect(ctx.action).toBe(Action.NEXT)
	})
})
