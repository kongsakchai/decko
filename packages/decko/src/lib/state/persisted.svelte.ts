import { isBrowser } from '#lib/logic/browser.js'

import { on } from 'svelte/events'
import { createSubscriber } from 'svelte/reactivity'

export class PersistedState<T> {
	readonly #key: string
	readonly #fallback: T

	readonly #storage?: Storage
	readonly #subscribe?: () => void
	#update?: () => void

	constructor(key: string, fallback: T) {
		this.#key = key
		this.#fallback = fallback

		if (!isBrowser()) return

		this.#storage = window.localStorage
		this.#subscribe = createSubscriber((update) => {
			this.#update = update
			const off = on(window, 'storage', (e) => {
				if (e.key !== this.#key || e.newValue === null) return
				update()
			})
			return () => off()
		})
	}

	get current() {
		this.#subscribe?.()
		const store = this.#storage?.getItem(this.#key)
		try {
			return store ? JSON.parse(store) : this.#fallback
		} catch {
			this.#storage?.removeItem(this.#key)
			return this.#fallback
		}
	}

	set current(val: T) {
		this.#update?.()
		this.#storage?.setItem(this.#key, JSON.stringify(val))
	}
}
