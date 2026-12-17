import type { Extension } from '@deckomd/parser'

import type { Heading } from 'mdast'

export interface SlideHeading {
	title: string
	depth: number
	page: number
}

export const headingExtension: Extension = (ctx) => {
	if (ctx.node.type !== 'heading') return
	const node = ctx.node as Heading
	const heading = (ctx.parser.data.heading ?? []) as SlideHeading[]
	heading.push({
		title: node.children.map((m) => (m.type === 'text' ? m.value : '')).join(' '),
		depth: node.depth,
		page: (ctx.node.indexGroup ?? 0) + 1
	})

	ctx.parser.data.heading = heading
}
