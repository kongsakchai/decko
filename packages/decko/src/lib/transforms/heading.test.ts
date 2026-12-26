import type { ExtensionContext } from '@deckomd/parser'

import { describe, expect, it } from 'vitest'

import { headingExtension } from './heading.js'

function createContext(overrides: Partial<ExtensionContext> = {}): ExtensionContext {
	const parser = {
		slides: [{ startAt: 0 }],
		style: [],
		script: [],
		data: {}
	} as ExtensionContext['parser']

	return {
		node: { type: 'heading', depth: 2, children: [{ type: 'text', value: 'Hello' }] } as any,
		nodeAttrs: {},
		parents: [],
		root: { type: 'root', children: [] },
		parser,
		currentSlide: parser.slides[0],
		...overrides
	}
}

describe('headingExtension', () => {
	it('should ignore non-heading nodes', () => {
		const ctx = createContext({ node: { type: 'paragraph' } as any })

		headingExtension(ctx)

		expect(ctx.parser.data.heading).toBeUndefined()
	})

	it('should collect heading title, depth and page', () => {
		const ctx = createContext({
			node: {
				type: 'heading',
				depth: 1,
				indexGroup: 2,
				children: [
					{ type: 'text', value: 'Hello' },
					{ type: 'emphasis', children: [{ type: 'text', value: 'world' }] },
					{ type: 'text', value: 'Decko' }
				]
			} as any
		})

		headingExtension(ctx)

		expect(ctx.parser.data.heading).toEqual([{ title: 'Hello  Decko', depth: 1, page: 3 }])
	})

	it('should append to existing headings and default page to one', () => {
		const ctx = createContext()
		ctx.parser.data.heading = [{ title: 'Existing', depth: 1, page: 1 }]

		headingExtension(ctx)

		expect(ctx.parser.data.heading).toEqual([
			{ title: 'Existing', depth: 1, page: 1 },
			{ title: 'Hello', depth: 2, page: 1 }
		])
	})
})
