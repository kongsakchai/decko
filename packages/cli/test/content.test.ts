import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { findMarkdowns, readMarkdown } from '../src/helper/content.js'

let root: string

const touch = (...segments: string[]) => {
	const file = path.join(root, ...segments)
	mkdirSync(path.dirname(file), { recursive: true })
	writeFileSync(file, '')
}

beforeEach(() => {
	root = mkdtempSync(path.join(tmpdir(), 'decko-content-'))
})

afterEach(() => {
	rmSync(root, { recursive: true, force: true })
})

describe('findMarkdowns', () => {
	it('should find markdown files recursively using posix separators', () => {
		touch('a.md')
		touch('nested/b.md')
		touch('nested/deep/c.md')
		touch('not-markdown.txt')

		expect(findMarkdowns(root).sort()).toEqual(['a.md', 'nested/b.md', 'nested/deep/c.md'])
	})

	it('should skip hidden entries and ignored directories', () => {
		touch('visible.md')
		touch('.hidden/secret.md')
		touch('.hidden.md')
		touch('node_modules/pkg/README.md')
		touch('dist/out.md')

		expect(findMarkdowns(root)).toEqual(['visible.md'])
	})

	it('should return an empty array when there are no markdown files', () => {
		touch('notes.txt')

		expect(findMarkdowns(root)).toEqual([])
	})
})

describe('readMarkdown', () => {
	it('should read a markdown file', () => {
		touch('slide.md')
		writeFileSync(path.join(root, 'slide.md'), '# Hello')

		expect(readMarkdown(path.join(root, 'slide.md'))).toBe('# Hello')
	})

	it('should return undefined for missing or non-markdown files', () => {
		touch('slide.txt')

		expect(readMarkdown(path.join(root, 'missing.md'))).toBeUndefined()
		expect(readMarkdown(path.join(root, 'slide.txt'))).toBeUndefined()
	})
})
