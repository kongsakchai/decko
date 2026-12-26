import { afterEach, describe, expect, it, vi } from 'vitest'

import { Theme } from './theme.svelte.js'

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
	const documentElement = { dataset: {} as Record<string, string> }
	vi.stubGlobal('window', { localStorage: storage })
	vi.stubGlobal('document', { documentElement })
	return { storage, documentElement }
}

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('Theme', () => {
	it('should default to the default theme', () => {
		const { documentElement } = stubBrowser()
		const theme = new Theme()

		expect(theme.current).toBe('default')
		expect(documentElement.dataset.theme).toBe('default')
		expect(theme.all).toEqual([])
	})

	it('should update and persist the current theme', () => {
		const { storage, documentElement } = stubBrowser()
		const theme = new Theme()

		theme.current = 'claude'

		expect(theme.current).toBe('claude')
		expect(theme.all).toEqual([])
		expect(storage.setItem).toHaveBeenCalledWith('deck-theme', JSON.stringify('claude'))
		expect(documentElement.dataset.theme).toBe('claude')
	})

	it('should restore the persisted theme', () => {
		stubBrowser(createStorage({ 'deck-theme': JSON.stringify('dracula') }))

		expect(new Theme().current).toBe('dracula')
	})

	it('should setup themes and only apply a transient theme that is listed', () => {
		const { documentElement } = stubBrowser()
		const theme = new Theme()

		theme.setup('ocean', ['default', 'ocean'])

		expect(theme.all).toEqual(['default', 'ocean'])
		expect(theme.current).toBe('ocean')
		expect(documentElement.dataset.theme).toBe('ocean')

		theme.setup('missing', ['default'])
		expect(theme.current).toBe('default')

		theme.setOverride(undefined)
		expect(theme.current).toBe('default')
	})

	it('should override and clear the theme', () => {
		const { documentElement } = stubBrowser()
		const theme = new Theme()
		theme.setup(undefined, ['default', 'ocean'])

		theme.setOverride('ocean')

		expect(theme.current).toBe('ocean')
		expect(documentElement.dataset.theme).toBe('ocean')

		theme.setOverride('missing')

		expect(theme.current).toBe('default')

		theme.setOverride('ocean')
		theme.clearOverride()

		expect(theme.current).toBe('default')
		expect(documentElement.dataset.theme).toBe('default')
	})
})
