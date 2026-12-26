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
	const { resolveInsideRoot } = await import('../src/helper/paths.ts')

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
	const { resolveViteCacheDir } = await import('../src/helper/paths.ts')

	it('should use a separate cache per deck', () => {
		const first = resolveViteCacheDir('/decks/first')
		const second = resolveViteCacheDir('/decks/second')

		expect(first).toContain(path.join('decko-vite'))
		expect(first).not.toBe(second)
		expect(resolveViteCacheDir('/decks/first')).toBe(first)
	})
})

describe('path helpers', async () => {
	const { isIgnoredPath, isWatchedFile, resolveSource, toPosixPath, toSystemPath, userCwd, resolveUser } =
		await import('../src/helper/paths.ts')

	it('should detect ignored and watched paths', () => {
		expect(isIgnoredPath('.hidden/slide.md')).toBe(true)
		expect(isIgnoredPath('node_modules/pkg/slide.md')).toBe(true)
		expect(isIgnoredPath('dist/slide.md')).toBe(true)
		expect(isIgnoredPath('coverage/slide.md')).toBe(true)
		expect(isIgnoredPath('out/slide.md')).toBe(true)
		expect(isIgnoredPath('dist_pdf/slide.pdf')).toBe(true)
		expect(isIgnoredPath('slides/slide.md')).toBe(false)

		expect(isWatchedFile('slide.md')).toBe(true)
		expect(isWatchedFile('STYLE.CSS')).toBe(true)
		expect(isWatchedFile('image.png')).toBe(false)
	})

	it('should resolve source paths inside the root', () => {
		expect(resolveSource('/deck', '/deck/slides', 'image.png')).toEqual({
			absolute: '/deck/slides/image.png',
			relative: 'slides/image.png'
		})
		expect(resolveSource('/deck', '/deck/slides', '/deck/logo.png')).toEqual({
			absolute: '/deck/logo.png',
			relative: 'logo.png'
		})
		expect(resolveSource('/deck', '/deck/slides', '/logo.png')).toEqual({
			absolute: '/deck/slides/logo.png',
			relative: 'slides/logo.png'
		})
		expect(resolveSource('/deck', '/deck/slides', '../../outside.png')).toBeUndefined()
		expect(resolveSource('/deck', '/deck', '.cache/image.png')).toBeUndefined()
	})

	it('should convert between system and posix paths', () => {
		const system = toSystemPath('a/b/c.png')
		expect(system).toBe(path.join('a', 'b', 'c.png'))
		expect(toPosixPath(system)).toBe('a/b/c.png')
	})

	it('should resolve user paths from the captured cwd', () => {
		expect(userCwd).toBe('/home')
		expect(resolveUser('deck')).toBe(path.resolve('/home', 'deck'))
	})
})
