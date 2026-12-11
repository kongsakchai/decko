import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

beforeEach(() => {
	vi.resetModules()
})

afterEach(() => {
	vi.restoreAllMocks()
})

describe('resolveInsideRoot', async () => {
	vi.spyOn(process, 'cwd').mockReturnValue('/home')
	const { resolveInsideRoot } = await import('../src/paths.ts')

	it('should return resolved when absolute is inside', () => {
		expect(resolveInsideRoot('/home/me/slide', '/home/me/slide/01-decko/slide.md')).toEqual({
			absolute: '/home/me/slide/01-decko/slide.md',
			relative: '01-decko/slide.md'
		})
	})

	it('should throw when root is not absolute', () => {
		expect(() => resolveInsideRoot('me/slide', '/home/me/slide/01-decko/slide.md')).toThrow()
	})

	it('should throw when is relative', () => {
		expect(() => resolveInsideRoot('/home/me/slide', './01-decko/slide.md')).toThrow()
	})

	it('should return undefined when absolute is outside', () => {
		expect(resolveInsideRoot('/home/me/slide', '/home/me/slide/../01-decko/slide.md')).toBeUndefined()
	})
})

describe('resolveViteCacheDir', async () => {
	const { resolveViteCacheDir } = await import('../src/paths.ts')

	it('should use a separate cache per deck', () => {
		const first = resolveViteCacheDir('/decks/first')
		const second = resolveViteCacheDir('/decks/second')

		expect(first).toContain(path.join('decko-vite'))
		expect(first).not.toBe(second)
		expect(resolveViteCacheDir('/decks/first')).toBe(first)
	})
})
