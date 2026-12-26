import { afterEach, describe, expect, it, vi } from 'vitest'

import { DarkMode, parseDark } from './dark.svelte.js'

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
	const classes = new Set<string>()
	const documentElement = {
		classList: {
			toggle: vi.fn((name: string, force?: boolean) => {
				if (force) classes.add(name)
				else classes.delete(name)
				return force ?? classes.has(name)
			}),
			contains: (name: string) => classes.has(name)
		}
	}
	vi.stubGlobal('window', { localStorage: storage })
	vi.stubGlobal('document', { documentElement })
	return { storage, documentElement, classes }
}

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('parseDark', () => {
	it('should map booleans to modes and ignore other values', () => {
		expect(parseDark(true)).toBe('dark')
		expect(parseDark(false)).toBe('light')
		expect(parseDark('dark')).toBeUndefined()
		expect(parseDark(undefined)).toBeUndefined()
	})
})

describe('DarkMode', () => {
	it('should default to light and toggle dark mode', () => {
		const { storage, classes } = stubBrowser()
		const dark = new DarkMode()

		expect(dark.isDark).toBe(false)
		expect(classes.has('dark')).toBe(false)

		dark.toggle()

		expect(dark.isDark).toBe(true)
		expect(classes.has('dark')).toBe(true)
		expect(storage.setItem).toHaveBeenCalledWith('decko-theme-mode', JSON.stringify('dark'))

		dark.isDark = false

		expect(dark.isDark).toBe(false)
		expect(classes.has('dark')).toBe(false)
	})

	it('should restore the persisted mode', () => {
		stubBrowser(createStorage({ 'decko-theme-mode': JSON.stringify('dark') }))

		expect(new DarkMode().isDark).toBe(true)
	})

	it('should override the persisted mode until cleared', () => {
		stubBrowser(createStorage({ 'decko-theme-mode': JSON.stringify('dark') }))
		const dark = new DarkMode()

		dark.setOverride('light')

		expect(dark.isDark).toBe(false)

		dark.clearOverride()

		expect(dark.isDark).toBe(true)

		dark.setOverride(undefined)

		expect(dark.isDark).toBe(true)
	})
})
