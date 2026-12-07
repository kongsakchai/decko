import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

beforeEach(() => {
	vi.resetModules()
})

afterEach(() => {
	vi.restoreAllMocks()
})

describe('resolveInsideRoot', async () => {
	vi.spyOn(process, 'cwd').mockReturnValue('/home')
	const { resolveInsideRoot } = await import('@/paths.ts')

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
