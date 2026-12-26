import { Parent } from 'mdast'
import { VFile } from 'vfile'
import { describe, expect, it, vi } from 'vitest'

import { directiveTransformer, parseYAML } from '../../src/transformers/directive.js'
import { ParserContext } from '../../src/types.js'

describe('directive transformer', () => {
	it('should merge local and global directives into slide', async () => {
		const context: ParserContext = {
			slides: [{ startAt: 0, directive: { b: 1 } }],
			style: [],
			script: [],
			data: {}
		}
		const node = {
			type: 'root',
			children: [
				{ type: 'html', value: '<!--local\ntitle: Hello\n-->' },
				{ type: 'html', value: '<!--global\ntheme: dark\n-->' },
				{ type: 'html', value: '<!--local\n-->' },
				{ type: 'html', value: '<!--local\nnot yaml: [\n-->' },
				{ type: 'html', value: '<!-- just a note -->' },
				{ type: 'html', value: '<div>plain</div>' },
				{
					type: 'blockquote',
					children: [{ type: 'html', value: '<!--global\nnested: true\n-->' }]
				},
				{ type: 'html', value: '<!--local\nfoo: bar\n-->', indexGroup: 5 }
			]
		}

		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
		const vfile = new VFile({ context })

		const transform = directiveTransformer()
		await transform(node, vfile, () => {})

		expect(warn).toHaveBeenCalledOnce()
		warn.mockRestore()

		expect(context.slides[0].directive).toEqual({ b: 1, title: 'Hello' })
		expect(context.slides[0].global).toEqual({ theme: 'dark' })
		expect(context.slides[0].note).toBe('just a note')

		expect(node.children).toHaveLength(6)
		expect(node.children[0]).toEqual({ type: 'html', value: '<!--local\n-->' })
		expect(node.children[1]).toEqual({ type: 'html', value: '<!--local\nnot yaml: [\n-->' })
		expect(node.children[2]).toEqual({ type: 'html', value: '<!-- just a note -->' })
		expect(node.children[3]).toEqual({ type: 'html', value: '<div>plain</div>' })
		expect((node.children[4] as Parent).children[0]).toEqual({
			type: 'html',
			value: '<!--global\nnested: true\n-->'
		})
		expect(node.children[5]).toMatchObject({ value: '<!--local\nfoo: bar\n-->', indexGroup: 5 })
	})

	it('should match the local marker case-insensitively and trim note content', async () => {
		const context: ParserContext = {
			slides: [{ startAt: 0 }],
			style: [],
			script: [],
			data: {}
		}
		const node = {
			type: 'root',
			children: [
				{ type: 'html', value: '<!-- LOCAL title: Hi -->' },
				{ type: 'html', value: '<!--\n  spaced note  \n-->' }
			]
		}
		const vfile = new VFile({ context })

		await directiveTransformer()(node, vfile, () => {})

		expect(context.slides[0].directive).toEqual({ title: 'Hi' })
		expect(context.slides[0].note).toBe('spaced note')
		expect(node.children).toHaveLength(1)
	})
})

describe('parseYAML', () => {
	it('should parse valid yaml', () => {
		expect(parseYAML('title: Hello')).toEqual({ title: 'Hello' })
	})

	it('should return empty object and warn when yaml invalid', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

		expect(parseYAML('foo: [')).toEqual({})
		expect(warn).toHaveBeenCalledOnce()

		warn.mockRestore()
	})
})
