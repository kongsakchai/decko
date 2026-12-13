import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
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
	})
})
