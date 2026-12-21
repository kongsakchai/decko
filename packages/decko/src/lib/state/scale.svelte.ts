import { PersistedState } from './persisted.svelte.js'

export class SlideScale {
	readonly #font = new PersistedState<number>('decko-font-scale', 1)
	readonly #slide = new PersistedState<number>('decko-slide-scale', 1)

	get font() {
		return this.#font.current
	}

	set font(val: number) {
		this.#font.current = val
	}

	get slide() {
		return this.#slide.current
	}

	set slide(val: number) {
		this.#slide.current = val
	}
}

export const scaleState = new SlideScale()
