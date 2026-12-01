import { describe, expect, it, vi } from 'vitest'

const storage = vi.hoisted(() => {
	const store: Record<string, string> = {}
	return {
		getItem: vi.fn((key: string) => store[key] ?? null),
		setItem: vi.fn((key: string, value: string) => {
			store[key] = value
		}),
		seed(key: string, value: string) {
			store[key] = value
		},
		reset() {
			for (const key in store) delete store[key]
		}
	}
})

const events = vi.hoisted(() => {
	const handlers: Record<string, ((e: StorageEvent) => void)[]> = {}
	return {
		emit(key: string, newValue: string | null) {
			for (const handler of handlers.storage ?? []) {
				handler({ key, newValue } as StorageEvent)
			}
		},
		on: vi.fn((target: EventTarget, type: string, handler: (e: StorageEvent) => void) => {
			;(handlers[type] ??= []).push(handler)
			return () => {}
		})
	}
})

vi.mock('svelte/events', () => ({ on: events.on }))
vi.mock('svelte/reactivity', () => ({
	createSubscriber: (subscribe: (update: () => void) => () => void) => {
		let cleanup: (() => void) | undefined
		const subscriber = () => {
			// destroy the previous subscription on resubscribe, like svelte does
			cleanup?.()
			cleanup = subscribe(() => {})
		}
		return subscriber
	}
}))

import { beforeEach } from 'vitest'

import { DarkMode, darkModeState } from './dark.svelte.js'
import { PersistedState } from './persisted.svelte.js'
import { fontScaleState, slideScaleState } from './scale.svelte.js'
import { Theme, themeState } from './theme.svelte.js'

beforeEach(() => {
	storage.reset()
	storage.getItem.mockClear()
	storage.setItem.mockClear()
	events.on.mockClear()

	vi.stubGlobal('window', {
		localStorage: {
			getItem: storage.getItem,
			setItem: storage.setItem
		},
		addEventListener: events.on
	})
	vi.stubGlobal('document', {
		documentElement: {
			classList: { toggle: vi.fn() },
			dataset: {} as Record<string, string>
		}
	})
})

describe('PersistedState', () => {
	it('should fall back to the default value when nothing is stored', () => {
		const state = new PersistedState<string>('decko-test', 'fallback')

		expect(state.current).toBe('fallback')
	})

	it('should read the stored value', () => {
		storage.seed('decko-test', JSON.stringify('stored'))
		const state = new PersistedState<string>('decko-test', 'fallback')

		expect(state.current).toBe('stored')
	})

	it('should write the value to storage', () => {
		const state = new PersistedState<string>('decko-test', 'fallback')

		state.current = 'saved'

		expect(storage.setItem).toHaveBeenCalledWith('decko-test', JSON.stringify('saved'))
		expect(state.current).toBe('saved')
	})

	it('should not access storage on the server', () => {
		vi.stubGlobal('window', undefined)
		vi.stubGlobal('document', undefined)

		const state = new PersistedState<string>('decko-ssr', 'default')

		expect(state.current).toBe('default')
		expect(storage.getItem).not.toHaveBeenCalled()
	})
})

describe('DarkMode', () => {
	it('should apply the current mode as a class to the document', () => {
		const toggle = vi.fn()
		vi.stubGlobal('document', {
			documentElement: {
				classList: { toggle },
				dataset: {} as Record<string, string>
			}
		})

		new DarkMode()

		expect(toggle).toHaveBeenCalledWith('dark', false)
	})

	it('should toggle between light and dark', () => {
		const toggle = vi.fn()
		vi.stubGlobal('document', {
			documentElement: {
				classList: { toggle },
				dataset: {} as Record<string, string>
			}
		})
		const mode = new DarkMode()

		expect(mode.isDark).toBe(false)

		mode.toggle()

		expect(mode.isDark).toBe(true)
		expect(toggle).toHaveBeenLastCalledWith('dark', true)

		mode.toggle()

		expect(mode.isDark).toBe(false)
		expect(toggle).toHaveBeenLastCalledWith('dark', false)
	})
})

describe('Theme', () => {
	it('should expose the current theme and apply it to the document', () => {
		const theme = new Theme()

		expect(theme.current).toBe('default')
		expect(document.documentElement.dataset.theme).toBe('default')
	})

	it('should set a new theme', () => {
		const theme = new Theme()

		theme.current = 'dracula'

		expect(theme.current).toBe('dracula')
		expect(document.documentElement.dataset.theme).toBe('dracula')
	})

	it('should set up forced and available themes', () => {
		const theme = new Theme()

		theme.setup('catppuccin', ['default', 'catppuccin', 'dracula'])

		expect(theme.all).toEqual(['default', 'catppuccin', 'dracula'])
		expect(theme.current).toBe('catppuccin')
	})

	it('should keep the selected theme when the forced theme is not available', () => {
		const theme = new Theme()

		theme.setup('unknown', ['default'])
		expect(theme.current).toBe('default')

		theme.setup('', [])
		expect(theme.current).toBe('default')
	})

	it('should clear the forced theme when setting a new current theme', () => {
		const theme = new Theme()

		theme.setup('catppuccin', ['default', 'catppuccin'])
		expect(theme.current).toBe('catppuccin')

		theme.current = 'dracula'
		expect(theme.current).toBe('dracula')
	})
})

describe('state singletons', () => {
	it('should export the font and slide scale states with defaults', () => {
		expect(fontScaleState.current).toBe(1)
		expect(slideScaleState.current).toBe(1)
	})

	it('should export singleton instances', () => {
		expect(darkModeState).toBeInstanceOf(DarkMode)
		expect(themeState).toBeInstanceOf(Theme)
	})

	it('should refresh all instances when another tab writes the same key', () => {
		const a = new PersistedState<string>('decko-sync', 'light')
		const b = new PersistedState<string>('decko-sync', 'light')

		expect(a.current).toBe('light')
		expect(b.current).toBe('light')

		// another tab writes the value, then fires the storage event
		storage.seed('decko-sync', JSON.stringify('dark'))
		events.emit('decko-sync', JSON.stringify('dark'))

		expect(a.current).toBe('dark')
		expect(b.current).toBe('dark')
	})

	it('should ignore storage events for other keys and null values', () => {
		const state = new PersistedState<string>('decko-ignore', 'base')

		expect(state.current).toBe('base')

		// different key -> ignored
		storage.seed('decko-ignore', JSON.stringify('x'))
		events.emit('other-key', JSON.stringify('other'))

		// same key but null -> ignored
		state.current = 'keep'
		expect(state.current).toBe('keep')
		events.emit('decko-ignore', null)

		// same key with value -> applied (re-read)
		storage.seed('decko-ignore', JSON.stringify('changed'))
		events.emit('decko-ignore', JSON.stringify('changed'))
		expect(state.current).toBe('changed')
	})
})