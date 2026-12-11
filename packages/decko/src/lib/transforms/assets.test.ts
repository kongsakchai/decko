import type { Directive } from '@deckomd/parser'

import { describe, expect, it } from 'vitest'

import { assetsLinkExtension, getAssetImports } from './assets.js'

function createContext(node: any, data: Directive = {}) {
	const parser = {
		slides: [{ startAt: 0 }],
		style: [],
		script: [],
		data
	}

	return {
		root: { type: 'root', children: [] },
		node,
		nodeAttrs: {},
		parents: [],
		parser,
		currentSlide: parser.slides[0]
	} as any
}

describe('assetsLinkExtension', () => {
	it('should resolve image assets', () => {
		const data: Directive = {}
		const ctx = createContext({ type: 'image', url: 'image.png' }, data)

		assetsLinkExtension(ctx)

		expect(ctx.node.url).toBe('{__assets0}')
		expect(data.assets).toEqual({ 'image.png': '__assets0' })
	})

	it('should decode encoded asset urls', () => {
		const data: Directive = {}
		const ctx = createContext({ type: 'image', url: '../image/my%20photo.png' }, data)

		assetsLinkExtension(ctx)

		expect(ctx.node.url).toBe('{__assets0}')
		expect(data.assets).toEqual({ '../image/my photo.png': '__assets0' })
	})

	it('should keep malformed encoded asset urls', () => {
		const data: Directive = {}
		const ctx = createContext({ type: 'image', url: '100% off.png' }, data)

		assetsLinkExtension(ctx)

		expect(ctx.node.url).toBe('{__assets0}')
		expect(data.assets).toEqual({ '100% off.png': '__assets0' })
	})

	it('should reuse existing assets', () => {
		const data: Directive = { assets: { 'image.png': '__assets0' } }
		const ctx = createContext({ type: 'link', url: 'image.png' }, data)

		assetsLinkExtension(ctx)

		expect(ctx.node.url).toBe('{__assets0}')
	})

	it('should keep external, empty and markdown urls', () => {
		const data: Directive = {}
		const urls = [
			'',
			'https://example.com/a.png',
			'http://example.com/a.png',
			'//example.com/a.png',
			'readme.md',
			'mailto:someone@example.com'
		]

		for (const url of urls) {
			const ctx = createContext({ type: 'link', url }, data)
			assetsLinkExtension(ctx)
			expect(ctx.node.url).toBe(url)
		}

		expect(data.assets).toEqual({})
	})

	it('should resolve assets in html src attributes', () => {
		const data: Directive = {}
		const ctx = createContext({ type: 'html', value: '<img src="image.png" alt="image" />' }, data)

		assetsLinkExtension(ctx)

		expect(ctx.node.value).toBe('<img src="{__assets0}" alt="image" />')
	})

	it('should resolve assets in html href attributes', () => {
		const data: Directive = {}
		const ctx = createContext({ type: 'html', value: '<a href="file.pdf">file</a>' }, data)

		assetsLinkExtension(ctx)

		expect(ctx.node.value).toBe('<a href="{__assets0}">file</a>')
	})

	it('should ignore unrelated html nodes', () => {
		const data: Directive = {}
		const ctx = createContext({ type: 'html', value: '<div>content</div>' }, data)

		assetsLinkExtension(ctx)

		expect(ctx.node.value).toBe('<div>content</div>')
		expect(data.assets).toEqual({})
	})

	it('should ignore unsupported nodes', () => {
		const data: Directive = {}
		const ctx = createContext({ type: 'paragraph', children: [] }, data)

		assetsLinkExtension(ctx)

		expect(ctx.node).toEqual({ type: 'paragraph', children: [] })
		expect(data.assets).toEqual({})
	})
})

describe('getAssetImports', () => {
	it('should create import statements', () => {
		expect(
			getAssetImports({
				assets: {
					'image.png': 'image',
					'file.pdf': 'file'
				}
			})
		).toEqual(['import image from "image.png"', 'import file from "file.pdf"'])
	})

	it('should return empty array when assets are invalid', () => {
		expect(getAssetImports({})).toEqual([])
		expect(getAssetImports({ assets: null })).toEqual([])
		expect(getAssetImports({ assets: [] })).toEqual([])
		expect(getAssetImports({ assets: 'image.png' })).toEqual([])
	})

	it('should throw for invalid asset variable names', () => {
		expect(() => getAssetImports({ assets: { 'image.png': 'not-valid' } })).toThrow(
			'Invalid asset variable name "not-valid" for "image.png"'
		)
		expect(() => getAssetImports({ assets: { 'image.png': 10 } })).toThrow(
			'Invalid asset variable name "10" for "image.png"'
		)
	})
})
