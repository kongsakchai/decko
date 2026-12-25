import { createContext } from 'svelte'

type EventFunction = (name: string, ...args: unknown[]) => void

const [get, set] = createContext<EventContext>()

export class EventContext {
	#events: Map<string, EventFunction[]>

	constructor() {
		this.#events = new Map<string, EventFunction[]>()
	}

	static create() {
		return set(new EventContext())
	}

	static get() {
		return get()
	}

	static event(name: string) {
		const ctx = get()
		return (...args: unknown[]) => {
			ctx.update(name, ...args)
		}
	}

	sub(name: string, ...events: EventFunction[]) {
		if (this.#events.has(name)) {
			this.#events.get(name)?.push(...events)
		} else {
			this.#events.set(name, events)
		}
	}

	update(name: string, ...args: unknown[]) {
		const events = this.#events.get(name) ?? []
		events.forEach((f) => f(name, ...args))
	}
}
