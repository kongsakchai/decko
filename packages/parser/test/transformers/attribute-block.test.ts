import type { Root } from 'mdast'
import { VFile } from 'vfile'
import { describe, expect, it } from 'vitest'

import { attributeBlockTransformer } from '../../src/transformers/attribute-block.js'

async function transform(tree: Root) {
	const transformer = attributeBlockTransformer()
	await transformer(tree, new VFile(), () => {})
}

describe('attribute block transformer', () => {
	it('should apply attributes to parent and remove attribute block', async () => {
		const paragraph: any = {
			type: 'paragraph',
			children: [
				{ type: 'text', value: 'decko' },
				{
					type: 'attributeBlock',
					value: '',
					attr: { class: 'mt-auto', id: 'cover', disable: true }
				}
			]
		}
		const tree = { type: 'root', children: [paragraph] } as Root

		await transform(tree)

		expect(paragraph.data).toEqual({
			hProperties: { class: 'mt-auto', id: 'cover', disable: true }
		})
		expect(paragraph.children).toEqual([{ type: 'text', value: 'decko' }])
	})

	it('should merge attributes with existing hProperties and keep other data', async () => {
		const paragraph: any = {
			type: 'paragraph',
			data: {
				hName: 'section',
				hProperties: { class: 'existing', title: 'old' }
			},
			children: [
				{ type: 'text', value: 'decko' },
				{
					type: 'attributeBlock',
					value: '',
					attr: { class: 'new', id: 'cover' }
				}
			]
		}
		const tree = { type: 'root', children: [paragraph] } as Root

		await transform(tree)

		expect(paragraph.data).toEqual({
			hName: 'section',
			hProperties: { class: 'new', title: 'old', id: 'cover' }
		})
		expect(paragraph.children).toEqual([{ type: 'text', value: 'decko' }])
	})

	it('should create hProperties when parent has no data', async () => {
		const paragraph: any = {
			type: 'paragraph',
			children: [
				{ type: 'text', value: 'decko' },
				{ type: 'attributeBlock', value: '', attr: {} }
			]
		}
		const tree = { type: 'root', children: [paragraph] } as Root

		await transform(tree)

		expect(paragraph.data).toEqual({ hProperties: {} })
		expect(paragraph.children).toEqual([{ type: 'text', value: 'decko' }])
	})

	it('should convert non-last attribute block to escaped text', async () => {
		const paragraph: any = {
			type: 'paragraph',
			children: [
				{ type: 'text', value: 'decko ' },
				{ type: 'attributeBlock', value: '@{ .mt-auto }', attr: { class: 'mt-auto' } },
				{ type: 'text', value: ' parser' }
			]
		}
		const tree = { type: 'root', children: [paragraph] } as Root

		await transform(tree)

		expect(paragraph.data).toBeUndefined()
		expect(paragraph.children).toEqual([
			{ type: 'text', value: 'decko ' },
			{ type: 'text', value: "@{'{'} .mt-auto {'}'}" },
			{ type: 'text', value: ' parser' }
		])
	})

	it('should only apply the last attribute block', async () => {
		const paragraph: any = {
			type: 'paragraph',
			children: [
				{ type: 'text', value: 'decko' },
				{
					type: 'attributeBlock',
					value: '@{ class=first title=decko }',
					attr: { class: 'first', title: 'decko' }
				},
				{ type: 'text', value: ' parser' },
				{
					type: 'attributeBlock',
					value: '@{ class=second id=cover }',
					attr: { class: 'second', id: 'cover' }
				}
			]
		}
		const tree = { type: 'root', children: [paragraph] } as Root

		await transform(tree)

		expect(paragraph.data.hProperties).toEqual({
			class: 'second',
			id: 'cover'
		})
		expect(paragraph.children).toEqual([
			{ type: 'text', value: 'decko' },
			{ type: 'text', value: "@{'{'} class=first title=decko {'}'}" },
			{ type: 'text', value: ' parser' }
		])
	})

	it('should apply attributes to the closest parent only', async () => {
		const emphasis: any = {
			type: 'emphasis',
			children: [
				{ type: 'text', value: 'decko' },
				{ type: 'attributeBlock', value: '', attr: { class: 'nested' } }
			]
		}
		const paragraph: any = {
			type: 'paragraph',
			children: [{ type: 'text', value: 'hello ' }, emphasis]
		}
		const tree = { type: 'root', children: [paragraph] } as Root

		await transform(tree)

		expect(emphasis.data.hProperties).toEqual({ class: 'nested' })
		expect(emphasis.children).toEqual([{ type: 'text', value: 'decko' }])
		expect(paragraph.data).toBeUndefined()
		expect(paragraph.children).toHaveLength(2)
	})

	it('should ignore when tree is the attribute block itself', async () => {
		const tree = {
			type: 'attributeBlock',
			value: '',
			attr: { class: 'mt-auto' }
		} as unknown as Root

		await transform(tree)

		expect(tree).toEqual({
			type: 'attributeBlock',
			value: '',
			attr: { class: 'mt-auto' }
		})
	})
})
