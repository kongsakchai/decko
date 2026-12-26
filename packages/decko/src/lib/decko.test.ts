import { beforeEach, describe, expect, it, vi } from 'vitest'

import { decko } from './index.js'

const mocks = vi.hoisted(() => {
	const parse = vi.fn()

	return {
		parse,
		createSlideParser: vi.fn(() => ({ parse })),
		extractFrontmatter: vi.fn(),
		createHighlighter: vi.fn(),
		createJavaScriptRegexEngine: vi.fn(() => ({})),
		compressToBase64: vi.fn(() => 'compressed'),
		render: vi.fn(() => ({ svg: '<svg>graph TD</svg>' })),
		createMagicMoveMachine: vi.fn(() => ({ commit: vi.fn(() => ({ current: { value: '' } })) })),
		codeToKeyedTokens: vi.fn(() => [])
	}
})

vi.mock('@deckomd/parser', () => ({
	createSlideParser: mocks.createSlideParser,
	extractFrontmatter: mocks.extractFrontmatter
}))
vi.mock('shiki', () => ({ createHighlighter: mocks.createHighlighter }))
vi.mock('shiki/engine/javascript', () => ({
	createJavaScriptRegexEngine: mocks.createJavaScriptRegexEngine
}))
vi.mock('@shikijs/magic-move/core', () => ({
	createMagicMoveMachine: mocks.createMagicMoveMachine,
	codeToKeyedTokens: mocks.codeToKeyedTokens
}))
vi.mock('@shikijs/transformers', () => ({
	transformerMetaHighlight: vi.fn(() => ({})),
	transformerMetaWordHighlight: vi.fn(() => ({})),
	transformerNotationDiff: vi.fn(() => ({})),
	transformerNotationErrorLevel: vi.fn(() => ({})),
	transformerNotationFocus: vi.fn(() => ({})),
	transformerNotationHighlight: vi.fn(() => ({})),
	transformerNotationWordHighlight: vi.fn(() => ({}))
}))
vi.mock('lz-string', () => ({
	default: { compressToBase64: mocks.compressToBase64 }
}))
vi.mock('pele', () => ({ render: mocks.render }))

type Slide = {
	index: number
	directive: Record<string, unknown>
	content: string
}

function mockParseResult(
	options: {
		slides?: Slide[]
		script?: string[]
		style?: string[]
		data?: Record<string, unknown>
	} = {}
) {
	mocks.extractFrontmatter.mockReturnValue({
		body: '# Hello',
		metadata: { title: 'Title', themes: ['default', 'claude'], css: ['main.css'] }
	})
	mocks.parse.mockResolvedValue({
		slides: options.slides ?? [
			{ index: 0, directive: {}, content: '<h1>One</h1>' },
			{
				index: 1,
				directive: { class: 'wide', split: 2, step: 2 },
				content: '<p>Two</p>',
				note: 'note'
			}
		],
		script: options.script ?? ['const answer = 42'],
		style: options.style ?? ['.a { color: red; }'],
		data: options.data ?? { hasCode: true, assets: { 'img.png': '__assets0' } }
	})
}

describe('decko', () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	it('should return a preprocessor group named decko', () => {
		const preprocessor = decko()

		expect(preprocessor.name).toBe('decko')
		expect(typeof preprocessor.markup).toBe('function')
		expect(mocks.createSlideParser).toHaveBeenCalledWith({
			codeContainer: expect.any(Function),
			codeHighlighter: expect.any(Function),
			extensions: expect.any(Array),
			postExtension: expect.any(Array),
			customAlerts: expect.any(Object)
		})
	})

	it('should ignore files that do not match the extension', async () => {
		const preprocessor = decko()

		const result = await preprocessor.markup?.({
			content: '# Hi',
			filename: 'notes.md'
		})

		expect(result).toBeUndefined()
		expect(mocks.parse).not.toHaveBeenCalled()
	})

	it('should compile .svelte.md files and return a single code block', async () => {
		mockParseResult()
		const preprocessor = decko()

		const result = await preprocessor.markup?.({
			content: '# Hello',
			filename: 'deck.svelte.md'
		})

		expect(result?.code).toBeDefined()
		expect(typeof result?.code).toBe('string')

		// slide data + scripts + styles are concatenated
		expect(result?.code).toContain('export const data =')
		expect(result?.code).toContain('<script lang="ts">')
		expect(result?.code).toContain('<style lang="postcss">')
		expect(result?.code).toContain('registerCopyCode()')
	})

	it('should map slide directives to page content', async () => {
		mockParseResult()
		const preprocessor = decko()

		const { code } = (await preprocessor.markup?.({
			content: '# Hello',
			filename: 'deck.svelte.md'
		})) ?? { code: '' }

		expect(code).toContain('class="slide-layout wide"')
		expect(code).toContain('<div class="split" style="--split-col: repeat(2,1fr)"><p>Two</p></div>')
		expect(code).toContain("layout='default'")
		expect(code).toContain("data-page='1'")
		expect(code).toContain("data-page='2'")
	})

	it('should serialize slideData with pages, steps and notes', async () => {
		mockParseResult()
		const preprocessor = decko()

		const { code } = (await preprocessor.markup?.({
			content: '# Hello',
			filename: 'deck.svelte.md'
		})) ?? { code: '' }

		expect(JSON.parse(code.match(/export const data = (\{.*?\})\n/s)?.[1] ?? '{}')).toEqual({
			title: 'Title',
			themes: ['default', 'claude'],
			css: ['main.css'],
			pages: [{ page: 1 }, { page: 2, note: 'note', step: 2 }]
		})
	})

	it('should add asset, theme and css imports to the script', async () => {
		mockParseResult()
		const preprocessor = decko()

		const { code } = (await preprocessor.markup?.({
			content: '# Hello',
			filename: 'deck.svelte.md'
		})) ?? { code: '' }

		expect(code).toContain('import __assets0 from "img.png"')
		expect(code).toContain("import '@deckomd/decko/themes/claude.css'")
		expect(code).toContain("import 'main.css'")
		expect(code).toContain("import { stepClass } from '@deckomd/decko/logic/step'")
	})

	it('should include script fragments and style fragments from the parser', async () => {
		mockParseResult({ script: ['const value = 1'], style: ['.b { padding: 0; }'] })
		const preprocessor = decko()

		const { code } = (await preprocessor.markup?.({
			content: '# Hello',
			filename: 'deck.svelte.md'
		})) ?? { code: '' }

		expect(code).toContain('const value = 1')
		expect(code).toContain('.b { padding: 0; }')
	})

	it('should fall back to the Decko title when metadata has no title', async () => {
		mockParseResult()
		mocks.extractFrontmatter.mockReturnValue({ body: '# Hello', metadata: {} })
		const preprocessor = decko()

		const { code } = (await preprocessor.markup?.({
			content: '# Hello',
			filename: 'deck.svelte.md'
		})) ?? { code: '' }

		const data = JSON.parse(code.match(/export const data = (\{.*?\})\n/s)?.[1] ?? '{}')
		expect(data.title).toBe('Decko')
	})

	it('should not render a page number for slides with no pagination', async () => {
		mockParseResult({
			slides: [
				{ index: 0, directive: { paginate: true }, content: '<p>One</p>' },
				{ index: 1, directive: {}, content: '<p>Two</p>' },
				{ index: 2, directive: { paginate: 'hold' }, content: '<p>Three</p>' },
				{ index: 3, directive: { paginate: 'skip' }, content: '<p>Four</p>' }
			]
		})
		const preprocessor = decko()

		const { code } = (await preprocessor.markup?.({
			content: '# Hello',
			filename: 'deck.svelte.md'
		})) ?? { code: '' }

		// relative numbers: 1 marks, 2 held (same), the rest not shown
		expect(code).toContain('<div class="slide-page-number">1</div>')
		expect(code).toContain('<div class="slide-page-number">2</div>')
		expect(code.match(/<div class="slide-page-number">/g)).toHaveLength(2)
	})

	it('should add layout and style to the section when provided', async () => {
		mockParseResult({
			slides: [
				{ index: 0, directive: { layout: 'center', style: 'color:red', bg: 'black' }, content: '<p>One</p>' }
			]
		})
		const preprocessor = decko()

		const { code } = (await preprocessor.markup?.({
			content: '# Hello',
			filename: 'deck.svelte.md'
		})) ?? { code: '' }

		expect(code).toContain("layout='center'")
		expect(code).toContain('style="color:red"')
		expect(code).toContain("<div class='slide-background' style='background: black'></div>")
	})

	it('should respect a custom extension', async () => {
		mockParseResult()
		const preprocessor = decko({ extension: '.deck.md' })

		const ignored = await preprocessor.markup?.({ content: '# Hi', filename: 'x.svelte.md' })
		const matched = await preprocessor.markup?.({ content: '# Hi', filename: 'x.deck.md' })

		expect(ignored).toBeUndefined()
		expect(matched?.code).toBeDefined()
	})

	it('should handle empty slides, scripts and styles', async () => {
		mockParseResult({ slides: [], script: [], style: [], data: {} })
		const preprocessor = decko()

		const result = await preprocessor.markup?.({ content: '# Hello', filename: 'deck.svelte.md' })

		expect(result?.code).toBeDefined()
		expect(result?.code).not.toContain('<style')
		expect(result?.code).not.toContain('registerCopyCode()')
	})
})
