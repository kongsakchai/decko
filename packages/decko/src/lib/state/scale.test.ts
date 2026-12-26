import { afterEach, describe, expect, it, vi } from 'vitest'

import { SlideScale } from './scale.svelte.js'

function configureBrowser(initial: Record<string, string> = {}) {
	const data = new Map<string, string>(Object.entries(initial))
	const storage = {
		getItem: vi.fn((key: string) => data.get(key) ?? null),
		setItem: vi.fn((key: string, value: string) => {
			data.set(key, value)
		}),
		removeItem: vi.fn((key: string) => {
			data.delete(key)
		})
	}
	vi.stubGlobal('window', { localStorage: storage })
	vi.stubGlobal('document', {})
	return storage
}

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('SlideScale', () => {
	it('should default font and slide scale to one', () => {
		configureBrowser()
		const scale = new SlideScale()

		expect(scale.font).toBe(1)
		expect(scale.slide).toBe(1)
	})

	it('should persist font and slide scales', () => {
		const storage = configureBrowser()
		const scale = new SlideScale()

		scale.font = 0.8
		scale.slide = 0.5

		expect(scale.font).toBe(0.8)
		expect(scale.slide).toBe(0.5)
		expect(storage.setItem).toHaveBeenCalledWith('decko-font-scale', '0.8')
		expect(storage.setItem).toHaveBeenCalledWith('decko-slide-scale', '0.5')
	})

	it('should restore persisted scales', () => {
		configureBrowser({ 'decko-font-scale': '1.4', 'decko-slide-scale': '0.9' })
		const scale = new SlideScale()

		expect(scale.font).toBe(1.4)
		expect(scale.slide).toBe(0.9)
	})
})
