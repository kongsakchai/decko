import { afterEach, describe, expect, it, vi } from 'vitest'

import { PersistedState } from './persisted.svelte.js'

function createStorage(initial: Record<string, string> = {}) {
	const data = new Map<string, string>(Object.entries(initial))

	return {
		data,
		getItem: vi.fn((key: string) => data.get(key) ?? null),
		setItem: vi.fn((key: string, value: string) => {
			data.set(key, value)
		}),
		removeItem: vi.fn((key: string) => {
			data.delete(key)
		})
	}
}

function stubBrowser(storage = createStorage()) {
	const target = new EventTarget()
	vi.stubGlobal('window', { localStorage: storage, addEventListener: target.addEventListener.bind(target) })
	vi.stubGlobal('document', {})
	return storage
}

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('PersistedState', () => {
	it('should return the fallback and skip storage outside a browser', () => {
		const state = new PersistedState('key', 'fallback')

		expect(state.current).toBe('fallback')

		expect(() => {
			state.current = 'next'
		}).not.toThrow()
		expect(state.current).toBe('fallback')
	})

	it('should persist and read values from localStorage', () => {
		const storage = stubBrowser()
		const state = new PersistedState('key', 'fallback')

		expect(state.current).toBe('fallback')

		state.current = 'next'

		expect(storage.setItem).toHaveBeenCalledWith('key', JSON.stringify('next'))
		expect(state.current).toBe('next')
	})

	it('should read a stored value', () => {
		stubBrowser(createStorage({ key: JSON.stringify({ value: 42 }) }))
		const state = new PersistedState('key', { value: 0 })

		expect(state.current).toEqual({ value: 42 })
	})

	it('should clear invalid stored json and return the fallback', () => {
		const storage = stubBrowser(createStorage({ key: '{invalid' }))
		const state = new PersistedState('key', 'fallback')

		expect(state.current).toBe('fallback')
		expect(storage.removeItem).toHaveBeenCalledWith('key')
	})
})
