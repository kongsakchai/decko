import { createContext } from 'svelte'

const [get, set] = createContext<ViewContext>()

export class Size {
	width = $state(0)
	height = $state(0)

	constructor(width = 0, height = 0) {
		this.width = width
		this.height = height
	}

	setSize(width = this.width, height = this.height) {
		this.width = width
		this.height = height
	}

	get aspect() {
		return this.height > 0 ? this.width / this.height : 0
	}

	get isEmpty() {
		return this.width <= 0 || this.height <= 0
	}
}

export interface ViewContextOptions {
	viewWidth?: number
	viewHeight?: number
	minZoom?: number
	maxZoom?: number
}

export class ViewContext {
	readonly slide: Size
	readonly viewport: Size
	readonly minZoom
	readonly maxZoom

	#zoom = $state<number>(1)

	fitScale = $derived.by(() => {
		if (this.slide.isEmpty || this.viewport.isEmpty) return 0
		return Math.min(this.viewport.width / this.slide.width, this.viewport.height / this.slide.height)
	})

	effectiveScale = $derived(this.#zoom * this.fitScale)

	constructor(
		width: number,
		height: number,
		{ viewWidth, viewHeight, minZoom = 1, maxZoom = 3 }: ViewContextOptions = {}
	) {
		this.slide = new Size(width, height)
		this.viewport = new Size(viewWidth ?? width, viewHeight ?? height)
		this.minZoom = minZoom
		this.maxZoom = maxZoom
	}

	static create(width: number, height: number, options?: ViewContextOptions) {
		return set(new ViewContext(width, height, options))
	}

	static get() {
		return get()
	}

	get zoom() {
		return this.#zoom
	}

	set zoom(val: number) {
		this.#zoom = Math.min(Math.max(val, this.minZoom), this.maxZoom)
	}

	get isZoomed() {
		return this.#zoom > this.minZoom
	}
}
