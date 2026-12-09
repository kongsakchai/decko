import type { Paragraph } from 'mdast'
import type { CompileContext } from 'mdast-util-from-markdown'
import type { Token } from 'micromark-util-types'
import markdown from 'remark-parse'
import { unified } from 'unified'
import { describe, expect, it } from 'vitest'

import { attributeBlock, attributeBlockFromMarkdown } from '../../src/extensions/attribute-block.js'
import { attributeFromMarkdown } from '../../src/extensions/attribute.js'
import { addFromMarkdownExtensions, addMicromarkExtensions } from '../../src/extensions/index.js'

const parser = unified()
	.use(markdown)
	.use(function (this) {
		addMicromarkExtensions(this, attributeBlock)
		addFromMarkdownExtensions(this, attributeBlockFromMarkdown, attributeFromMarkdown)
	})

describe('attribute block extension', async () => {
	it('should return attribute block mdast', async () => {
		const expected = {
			disable: true,
			title: 'decko',
			data: true,
			class: 'class-1 class-2',
			id: 'id-1',
			onclick: '{onclick}',
			svelteExpression: ['{...props}']
		}

		const node = parser.parse(
			'attr @{ disable data= _invalid .class-1 .class-2 #id-1 #id-2 title=decko onclick="{onclick}" {...props} }'
		)

		const paragraph = node.children[0] as Paragraph
		expect(paragraph.children).toHaveLength(2)
		expect(paragraph.children[0]).toMatchObject({
			type: 'text',
			value: 'attr '
		})
		expect(paragraph.children[1]).toMatchObject({
			type: 'attributeBlock',
			attr: expected
		})
	})

	it('should return empty when attribute empty', async () => {
		const node = parser.parse('attr @{}')

		const paragraph = node.children[0] as Paragraph
		expect(paragraph.children).toHaveLength(2)
		expect(paragraph.children[0]).toMatchObject({
			type: 'text',
			value: 'attr '
		})
		expect(paragraph.children[1]).toMatchObject({
			type: 'attributeBlock',
			attr: {}
		})
	})

	it('should return empty when key invalid', async () => {
		const node = parser.parse('attr @{ @data={data}}')

		const paragraph = node.children[0] as Paragraph
		expect(paragraph.children[0]).toMatchObject({
			type: 'text',
			value: 'attr '
		})
		expect(paragraph.children[1]).toMatchObject({
			type: 'attributeBlock',
			attr: {}
		})
	})

	it('should return undefined when syntax invalid', async () => {
		const testcase = ['decko @', 'decko @{', 'decko @{} decko']

		for (const str of testcase) {
			const node = parser.parse(str)

			const paragraph = node.children[0] as Paragraph
			expect(paragraph.children).toHaveLength(1)
			expect(paragraph.children[0]).toMatchObject({
				type: 'text',
				value: str
			})
		}
	})

	it('should return attribute with multiple line', async () => {
		const expected = {
			title: 'decko\ndecko',
			class: 'class-1 class-2'
		}

		const node = parser.parse('attr @{ title="decko\ndecko"\n.class-1\n.class-2 }')

		const paragraph = node.children[0] as Paragraph
		expect(paragraph.children[0]).toMatchObject({
			type: 'text',
			value: 'attr '
		})
		expect(paragraph.children[1]).toMatchObject({
			type: 'attributeBlock',
			attr: expected
		})
	})

	it('should return attribute with scope value', async () => {
		const expected = {
			case1: '{a + c}',
			case2: `\\"a\\"`,
			case3: '`${click}`',
			case4: '[]'
		}

		const node = parser.parse(`attr @{  case1={a + c} case2="\\"a\\"" case3=\`\${click}\` case4=[] }`)

		const paragraph = node.children[0] as Paragraph
		expect(paragraph.children).toHaveLength(2)
		expect(paragraph.children[0]).toMatchObject({
			type: 'text',
			value: 'attr '
		})
		expect(paragraph.children[1]).toMatchObject({
			type: 'attributeBlock',
			attr: expected
		})
	})

	it('should keep source value and attributes on node', () => {
		const node = { type: 'attributeBlock', value: '', attr: {} }
		const parent = { type: 'paragraph', children: [node] }
		const context = {
			stack: [parent, node],
			data: { attr: { class: ['class-1'] } },
			sliceSerialize: () => '@{ .class-1 }',
			exit: () => {}
		} as unknown as CompileContext

		attributeBlockFromMarkdown.exit!.attributeBlock!.call(context, {} as Token)

		expect(node.value).toBe('@{ .class-1 }')
		expect(node.attr).toEqual({ class: ['class-1'] })
		expect(parent.children).toHaveLength(1)
	})
})
