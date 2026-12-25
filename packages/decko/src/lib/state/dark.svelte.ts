import { isBrowser } from '#lib/logic/browser.js'
import type { SlideData } from '#lib/types.js'

import { PersistedState } from './persisted.svelte.js'

type Mode = 'light' | 'dark'

export class DarkMode {
	readonly #persisted = new PersistedState<Mode>('decko-theme-mode', 'light')
	#override = $state<Mode>()

	constructor() {
		this.#apply()
	}

	#apply() {
		if (isBrowser()) {
			document.documentElement.classList.toggle('dark', this.isDark)
		}
	}

	get #current(): Mode {
		return this.#override ?? this.#persisted.current
	}

	get isDark() {
		return this.#current === 'dark'
	}

	set isDark(val: boolean) {
		this.#persisted.current = parseDark(val)!
		this.#override = undefined
		this.#apply()
	}

	toggle() {
		this.isDark = !this.isDark
	}

	setOverride(v: Mode | undefined) {
		this.#override = v
		this.#apply()
	}

	clearOverride() {
		this.setOverride(undefined)
	}
}

export function parseDark(isDark: unknown) {
	if (isDark === true) return 'dark'
	if (isDark === false) return 'light'
	return undefined
}

export const darkState = new DarkMode()

export function setupDark(data: SlideData) {
	darkState.setOverride(parseDark(data.dark))
}
