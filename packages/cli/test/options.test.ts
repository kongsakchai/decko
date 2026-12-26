import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { resolveBuildMode, resolveOutDir } from '../src/helper/options.js'

afterEach(() => {
	vi.restoreAllMocks()
})

describe('resolveBuildMode', () => {
	it('should choose the build mode with single taking precedence', () => {
		expect(resolveBuildMode(true, false)).toBe('single-file')
		expect(resolveBuildMode(true, true)).toBe('single-file')
		expect(resolveBuildMode(false, true)).toBe('isolated')
		expect(resolveBuildMode(false, false)).toBe('shared')
	})
})

describe('resolveOutDir', () => {
	it('should resolve a directory inside the root', () => {
		expect(resolveOutDir('/decks/slides', 'build')).toBe(path.resolve('/decks/slides', 'build'))
		expect(resolveOutDir('/decks/slides', 'nested/out')).toBe(path.resolve('/decks/slides', 'nested/out'))
	})

	it('should fall back to the default output directory when outDir is root or outside', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

		expect(resolveOutDir('/decks/slides', '.', 'dist_pdf')).toBe(path.resolve('/decks/slides', 'dist_pdf'))
		expect(resolveOutDir('/decks/slides', '..', 'dist_pdf')).toBe(path.resolve('/decks/slides', 'dist_pdf'))
		expect(warn).toHaveBeenCalledTimes(2)
	})
})
