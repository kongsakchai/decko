import { describe, expect, it, vi } from 'vitest'

import { EventContext } from './event.js'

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

describe('EventContext', () => {
	it('should create and expose the singleton context', () => {
		expect(EventContext.get()).toBeUndefined()

		const ctx = EventContext.create()

		expect(ctx).toBeInstanceOf(EventContext)
		expect(EventContext.get()).toBe(ctx)
	})

	it('should subscribe handlers to an event and call all of them with arguments', () => {
		const ctx = EventContext.create()
		const first = vi.fn()
		const second = vi.fn()
		const other = vi.fn()

		ctx.sub('open', first)
		ctx.sub('open', second)
		ctx.sub('other', other)
		ctx.update('open', 1, 'two')

		expect(first).toHaveBeenCalledWith('open', 1, 'two')
		expect(second).toHaveBeenCalledWith('open', 1, 'two')
		expect(other).not.toHaveBeenCalled()
	})

	it('should ignore updates for events without subscribers', () => {
		const ctx = EventContext.create()

		expect(() => ctx.update('missing')).not.toThrow()
	})

	it('should create a callback that updates the current context', () => {
		const ctx = EventContext.create()
		const handler = vi.fn()
		ctx.sub('toggle', handler)

		const emit = EventContext.event('toggle')
		emit(true)

		expect(handler).toHaveBeenCalledWith('toggle', true)
	})
})
