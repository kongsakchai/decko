import { describe, expect, it, vi } from 'vitest'

import type { Context } from '../src/context.js'
import { EXPLORER_ID, virtualExplorer } from '../src/virtual/explorer.js'
import { HTML_SUFFIX, virtualEntryHTML } from '../src/virtual/html.js'
import { virtualRoutes } from '../src/virtual/index.js'
import { virtualMarkdown } from '../src/virtual/markdown.js'
import { PRINT_PREFIX, PRINT_SUFFIX, createPrintModuleId, virtualPrint } from '../src/virtual/print.js'
import { SLIDE_PREFIX, SLIDE_SUFFIX, createSlideModuleId, virtualSlide } from '../src/virtual/slide.js'
import { STYLE_ID, virtualStyle } from '../src/virtual/styles.js'
import { defineVirtualModule } from '../src/virtual/virtual.js'

function createContext(overrides: Partial<Context> = {}): Context {
	return {
		root: '/decks/demo',
		parent: '/decks/demo',
		single: undefined,
		data: {},
		markdowns: () => ['01.md', 'nested/02.md'],
		invalidateMarkdowns: vi.fn(),
		read: () => undefined,
		resolvePath: () => undefined,
		withSingle: () => createContext(overrides),
		...overrides
	} as unknown as Context
}

describe('defineVirtualModule', () => {
	it('should match and extract a static module id', () => {
		const mod = defineVirtualModule({ staticId: 'decko:test', content: () => '' })

		expect(mod.match('decko:test')).toBe(true)
		expect(mod.match('decko:other')).toBe(false)
		expect(mod.extract('decko:test')).toEqual({ id: 'decko:test', params: 'decko:test' })
	})

	it('should match string prefix and suffix and clean leading separators', () => {
		const mod = defineVirtualModule({
			prefix: 'slide:',
			suffix: '.md',
			params: 'markdown',
			content: () => ''
		})

		expect(mod.match('slide:/intro.md')).toBe(true)
		expect(mod.match('slide:/intro.txt')).toBe(false)
		expect(mod.match('other:/intro.md')).toBe(false)
		expect(mod.extract('slide:/nested/intro.md')).toEqual({
			id: 'slide:/nested/intro.md',
			markdown: 'nested/intro'
		})
	})

	it('should match regex prefix and suffix', () => {
		const mod = defineVirtualModule({
			prefix: /(?:decko:)?/,
			suffix: /(?:\/)?index\.html$/,
			content: () => ''
		})

		expect(mod.match('index.html')).toBe(true)
		expect(mod.match('decko:index.html')).toBe(true)
		expect(mod.match('/foo/index.html')).toBe(true)
		expect(mod.match('index.htm')).toBe(false)
	})

	it('should handle modules without prefix or suffix', () => {
		const mod = defineVirtualModule({ content: () => '' })

		expect(mod.match('anything')).toBe(true)
	})

	it('should handle empty input and custom fallback param name', () => {
		const prefixed = defineVirtualModule({ prefix: 'p:', content: () => '' })
		const suffixed = defineVirtualModule({ suffix: ':s', content: () => '' })
		const plain = defineVirtualModule({ params: 'file', content: () => '' })

		expect(prefixed.match('')).toBe(false)
		expect(suffixed.match('')).toBe(false)
		expect(plain.extract('plain')).toEqual({ id: 'plain', file: 'plain' })
		expect(defineVirtualModule({ content: () => '' }).extract('x')).toEqual({ id: 'x', params: 'x' })
	})

	it('should allow overriding match and extract', () => {
		const mod = defineVirtualModule({
			content: () => '',
			match: () => true,
			extract: (id) => ({ custom: id })
		})

		expect(mod.match('anything')).toBe(true)
		expect(mod.extract('id')).toEqual({ custom: 'id' })
	})
})

describe('virtualEntryHTML', () => {
	it('should use the single file as slide module when present', () => {
		const html = virtualEntryHTML(createContext({ single: '01.md' }))

		expect(html).toContain(`import App from '${createSlideModuleId('01.md')}'`)
		expect(html).toContain('decko:app.css')
	})

	it('should resolve markdown module path', () => {
		const html = virtualEntryHTML(createContext({ data: { module: '/01.md' } }))

		expect(html).toContain(`import App from '${createSlideModuleId('/01.md')}'`)
		expect(html).toContain('<div id="app"></div>')
		expect(HTML_SUFFIX).toBe('/index.html')
	})

	it('should resolve print module path', () => {
		const html = virtualEntryHTML(createContext({ data: { module: 'nested/print' } }))

		expect(html).toContain(`import App from '${createPrintModuleId('nested')}'`)
	})

	it('should fall back to the explorer module', () => {
		const html = virtualEntryHTML(createContext())

		expect(html).toContain(`import App from '${EXPLORER_ID}'`)
	})
})

describe('virtualSlide and virtualPrint', () => {
	it('should render a slide module', () => {
		const content = virtualSlide(createContext({ single: '01.md' }))

		expect(content).toContain("import { SlidePage } from '@deckomd/decko/pages'")
		expect(content).toContain("import Slide, { data } from '01.md'")
		expect(content).toContain('<SlidePage slide={Slide} data={data} />')
		expect(createSlideModuleId('a/b.md')).toBe(`${SLIDE_PREFIX}a/b.md${SLIDE_SUFFIX}`)
	})

	it('should render a print module', () => {
		const content = virtualPrint(createContext({ data: { markdown: '02.md' } }))

		expect(content).toContain("import { PrintPage } from '@deckomd/decko/pages'")
		expect(content).toContain("import Slide, { data } from '02.md'")
		expect(content).toContain('<PrintPage slide={Slide} data={data} printAPI="/api/print"/>')
		expect(createPrintModuleId('a/b.md')).toBe(`${PRINT_PREFIX}a/b.md${PRINT_SUFFIX}`)
	})

	it('should return 404 when markdown is missing', () => {
		expect(virtualSlide(createContext())).toBe('<h1>404</h1>')
		expect(virtualPrint(createContext())).toBe('<h1>404</h1>')
	})
})

describe('other virtual modules', () => {
	it('should render the explorer with title and files', () => {
		const content = virtualExplorer(createContext({ data: { title: 'My Deck' } }))

		expect(content).toContain('const contents: string[] = ["01.md","nested/02.md"]')
		expect(content).toContain('<ExplorerPage title="My Deck" files={contents} pdfPath="/print"/>')
	})

	it('should fall back to the parent folder name for explorer title', () => {
		const content = virtualExplorer(createContext({ root: '/decks/my-deck', parent: '/decks/my-deck' }))

		expect(content).toContain('<ExplorerPage title="my-deck"')
	})

	it('should render markdown content or 404', () => {
		const read = vi.fn((src: string) => (src === '01.md' ? '# Slide' : undefined))

		expect(virtualMarkdown(createContext({ read, single: '01.md' }))).toBe('# Slide')
		expect(virtualMarkdown(createContext({ read }))).toBe('<h1>404</h1>')
		expect(read).toHaveBeenCalledWith('01.md')
	})

	it('should render the style module with root and ignored sources', () => {
		const content = virtualStyle(createContext())

		expect(content).toContain("@import 'tailwindcss';")
		expect(content).toContain("@import '@deckomd/decko/decko.css';")
		expect(content).toContain("@source '/decks/demo/**/*.{html,js,ts,css,md,svelte}';")
		expect(content).toContain("@source not '/decks/demo/**/node_modules/**';")
		expect(STYLE_ID).toBe('decko:app.css')
	})

	it('should expose virtual routes that match by pattern', () => {
		const entry = virtualRoutes.find((route) => route.match('decko:index.html'))
		const slide = virtualRoutes.find((route) => route.match(`${SLIDE_PREFIX}01.md${SLIDE_SUFFIX}`))
		const markdown = virtualRoutes.find((route) => route.match('01.md'))

		expect(entry?.extract('decko:index.html')).toEqual({ id: 'decko:index.html', module: 'decko:' })
		expect(slide?.extract(`${SLIDE_PREFIX}01.md${SLIDE_SUFFIX}`)).toEqual({
			id: `${SLIDE_PREFIX}01.md${SLIDE_SUFFIX}`,
			markdown: '01.md'
		})
		expect(markdown?.extract('nested/02.md')).toEqual({ markdown: 'nested/02.md' })
	})
})
