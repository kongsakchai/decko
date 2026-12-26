import path from 'node:path'
import { describe, expect, it } from 'vitest'

import type { Context } from '../../src/context'
import { resolveSource } from '../../src/helper/paths'
import { slideLoaderPlugin } from '../../src/vite/loaders'

const root = '/deck'

function createContext(): Context {
	return {
		root,
		resolvePath(file: string) {
			const resolved = resolveSource(root, root, file)
			if (!resolved) return undefined

			return {
				...resolved,
				isFile: path.extname(resolved.absolute) !== '',
				isExists: true
			}
		}
	} as Context
}

function resolveId(id: string, importer?: string) {
	const plugin = slideLoaderPlugin(createContext())
	return (plugin.resolveId as (id: string, importer?: string) => string | null)(id, importer)
}

describe('slideLoaderPlugin', () => {
	it('should resolve assets relative to the root', () => {
		expect(resolveId('slides/image.png')).toBe(path.join(root, 'slides/image.png'))
	})

	it('should resolve relative assets against the importer', () => {
		expect(resolveId('../image/photo.png', 'slides/intro.md')).toBe(path.join(root, 'image/photo.png'))
		expect(resolveId('./logo.png', 'slides/intro.md')).toBe(path.join(root, 'slides/logo.png'))
	})

	it('should resolve relative assets when the importer is a root-relative url', () => {
		expect(resolveId('../image/photo.png', '/slides/intro.md')).toBe(path.join(root, 'image/photo.png'))
	})

	it('should resolve relative assets when the importer is an absolute path', () => {
		expect(resolveId('../image/photo.png', path.join(root, 'slides/intro.md'))).toBe(
			path.join(root, 'image/photo.png')
		)
	})

	it('should never resolve assets outside the root', () => {
		expect(resolveId('../outside.png', 'intro.md')).toBe(path.join(root, 'outside.png'))
		expect(resolveId(path.join(root, '..', 'outside.png'))).toBe(path.join(root, 'outside.png'))
	})

	it('should keep virtual module ids', () => {
		expect(resolveId('decko:app.css')).toBe('decko:app.css')
		expect(resolveId('slides/intro.md')).toBe('slides/intro.md')
	})

	it('should ignore unknown ids', () => {
		expect(resolveId('svelte')).toBeNull()
	})

	it('should load markdown, slide and style virtual modules', async () => {
		const ctx = {
			...createContext(),
			parent: root,
			data: {},
			markdowns: () => ['01.md'],
			read: (src: string) => `# ${src}`
		} as unknown as Context
		const plugin = slideLoaderPlugin(ctx)
		const load = plugin.load as (id: string) => Promise<string | undefined>

		expect(await load('01.md')).toBe('# 01.md')

		const slide = await load('decko:slide/01.md.svelte')
		expect(slide).toContain("import Slide, { data } from '01.md'")
		expect(slide).toContain('<SlidePage slide={Slide} data={data} />')

		const print = await load('decko:print/01.md.svelte')
		expect(print).toContain('<PrintPage slide={Slide} data={data} printAPI="/api/print"/>')

		expect(await load('decko:app.css')).toContain("@import 'tailwindcss';")
		expect(await load('decko:explorer.svelte')).toContain('const contents: string[] = ["01.md"]')
		expect(await load('unknown')).toBeUndefined()
	})
})
