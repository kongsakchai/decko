import type { Root } from 'mdast'
import type { Transformer } from 'unified'
import { visit } from 'unist-util-visit'

import { ParserContext } from '../types.js'

export const PAGE_BREAK_KEY = '\n---page-break---\n'

export function pageBreakTransformer(): Transformer {
	return (tree, vfile) => {
		const ctx = vfile.context as ParserContext

		visit(tree as Root, (node, index, parent) => {
			if (typeof index !== 'number' || !parent) return

			if (node.type === 'thematicBreak' && parent === tree) {
				ctx.slides.push({ breakIndex: index, global: ctx.slides.at(-1)?.global })

				parent.children.splice(index, 1, {
					type: 'text',
					value: PAGE_BREAK_KEY
				})
			} else {
				node.indexGroup = ctx.slides.length - 1
			}
		})
	}
}
