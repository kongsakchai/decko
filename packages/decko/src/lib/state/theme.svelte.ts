import { isBrowser } from '#lib/logic/browser.js'
import type { SlideData } from '#lib/types.js'
import { asString, asStringArray } from '#lib/utils.js'

import { PersistedState } from './persisted.svelte.js'

export class Theme {
	readonly #persisted = new PersistedState<string>('deck-theme', 'default')
	#override = $state<string>()
	#list = $state<string[]>([])

	constructor() {
		this.#apply()
	}

	#apply() {
		if (isBrowser()) {
			document.documentElement.dataset.theme = this.current
		}
	}

	get current() {
		return this.#override ?? this.#persisted.current
	}

	set current(v: string) {
		this.#override = undefined
		this.#persisted.current = v
		this.#apply()
	}

	get all() {
		return this.#list
	}

	setOverride(v: string | undefined) {
		this.#override = v && this.#list.includes(v) ? v : undefined
		this.#apply()
	}

	clearOverride() {
		this.setOverride(undefined)
	}

	setup(transient: string | undefined, themes: string[]) {
		this.#list = themes
		this.setOverride(transient)
	}
}

export const themeState = new Theme()

export function setupTheme(data: SlideData) {
	themeState.setup(asString(data.theme, ''), asStringArray(data.themes) ?? [])
}
