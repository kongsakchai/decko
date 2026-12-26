import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { createContext } from '../src/context.js'

let root: string

beforeEach(() => {
	root = mkdtempSync(path.join(tmpdir(), 'decko-context-'))
})

afterEach(() => {
	rmSync(root, { recursive: true, force: true })
})

describe('createContext', () => {
	it('should cache the markdown list until it is invalidated', () => {
		writeFileSync(path.join(root, 'a.md'), '')
		const ctx = createContext(root)

		expect(ctx.markdowns()).toEqual(['a.md'])

		writeFileSync(path.join(root, 'b.md'), '')
		expect(ctx.markdowns()).toEqual(['a.md'])

		ctx.invalidateMarkdowns()
		expect(ctx.markdowns().sort()).toEqual(['a.md', 'b.md'])
	})

	it('should share the markdown cache with single-file contexts', () => {
		writeFileSync(path.join(root, 'a.md'), '')
		const ctx = createContext(path.join(root, 'a.md'))
		const single = ctx.withSingle('a.md')

		expect(single.markdowns()).toBe(ctx.markdowns())
		expect(ctx.single).toBe('a.md')
		expect(single.single).toBe('a.md')
	})

	it('should read markdown and resolve paths relative to root', () => {
		writeFileSync(path.join(root, 'a.md'), '# Hello')
		writeFileSync(path.join(root, 'note.txt'), 'text')
		const ctx = createContext(root)

		expect(ctx.read('a.md')).toBe('# Hello')
		expect(ctx.read('missing.md')).toBeUndefined()
		expect(ctx.read('../outside.md')).toBeUndefined()

		expect(ctx.resolvePath('a.md')).toMatchObject({
			absolute: path.join(root, 'a.md'),
			relative: 'a.md',
			isFile: true,
			isExists: true
		})
		expect(ctx.resolvePath('note.txt')).toMatchObject({ isFile: true, isExists: true })
		expect(ctx.resolvePath('missing.md')).toMatchObject({ isFile: false, isExists: false })
		expect(ctx.resolvePath('../outside.md')).toBeUndefined()
		expect(ctx.resolvePath('.hidden/a.md')).toBeUndefined()
	})

	it('should resolve a file to its parent directory', () => {
		const file = path.join(root, 'nested', 'slide.md')
		mkdirSync(path.dirname(file), { recursive: true })
		writeFileSync(file, '# Slide')

		const ctx = createContext(file)

		expect(ctx.root).toBe(path.dirname(file))
		expect(ctx.parent).toBe(path.dirname(file))
		expect(ctx.single).toBe('slide.md')
		expect(ctx.markdowns()).toEqual(['slide.md'])
	})

	it('should keep data and support a custom root containing the source', () => {
		const file = path.join(root, 'decks', 'slide.md')
		mkdirSync(path.dirname(file), { recursive: true })
		writeFileSync(file, '# Slide')

		const ctx = createContext(file, { root, data: { title: 'My Deck' } })

		expect(ctx.root).toBe(root)
		expect(ctx.parent).toBe(path.dirname(file))
		expect(ctx.data).toEqual({ title: 'My Deck' })
	})

	it('should throw for missing input, empty directory and source outside root', () => {
		const outside = mkdtempSync(path.join(tmpdir(), 'decko-outside-'))
		try {
			writeFileSync(path.join(outside, 'slide.md'), '# Outside')
			expect(() => createContext(path.join(root, 'missing'))).toThrow('Path does not exist')
			expect(() => createContext(root, { noEmpty: true })).toThrow('markdown file not found!')
			expect(() => createContext(path.join(outside, 'slide.md'), { root })).toThrow(
				'Source is not inside the root directory'
			)
		} finally {
			rmSync(outside, { recursive: true, force: true })
		}
	})
})
