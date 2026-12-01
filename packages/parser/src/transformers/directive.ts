import type { Root } from 'mdast'
import type { Transformer } from 'unified'
import { visit } from 'unist-util-visit'
import YAML from 'yaml'

import { Directive, ParserContext } from '../types.js'

const DIRECTIVE_REGEX = /^<!--(global\s)?([\s\S]*)-->$/

export function directiveTransformer(): Transformer {
	return (tree, vfile) => {
		const ctx = vfile.context as ParserContext

		visit(tree as Root, 'html', (node, index, parent) => {
			if (typeof index !== 'number' || !parent || parent !== tree) return

			const page = ctx.slides[node.indexGroup ?? 0]
			if (!page) return

			const match = DIRECTIVE_REGEX.exec(node.value)
			if (!match) return

			const directive = parseYAML(match[2].trim())
			if (!directive || Object.keys(directive).length === 0) return

			if (match[1]) {
				page.global = { ...page.global, ...directive }
			} else {
				page.directive = { ...page.directive, ...directive }
			}

			parent.children.splice(index, 1)
			return index
		})
	}
}

export function parseYAML(value: string) {
	try {
		return YAML.parse(value) as Directive
	} catch (e) {
		console.warn(`\x1b[43m\x1b[30m WARN \x1b[0m\x1b[33m directive syntax invalid:\x1b[0m\n${e}`)
		return {} as Directive
	}
}
