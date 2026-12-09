import type { Root } from 'mdast'
import type { Transformer } from 'unified'
import { visit } from 'unist-util-visit'

import type { Attribute } from '../types.js'

const escapeSvelte = (value: string) => value.replaceAll(/[{}]/g, (char) => `{'${char}'}`)

export function attributeBlockTransformer(): Transformer {
	return (tree) => {
		visit(tree as Root, 'attributeBlock', (node, index, parent) => {
			if (typeof index !== 'number' || !parent) return

			if (index !== parent.children.length - 1) {
				parent.children[index] = {
					type: 'text',
					value: escapeSvelte(node.value),
					indexGroup: node.indexGroup
				}
				return index
			}

			parent.data ??= {}
			parent.data.hProperties = {
				...(parent.data.hProperties as Attribute | undefined),
				...node.attr
			}

			parent.children.splice(index, 1)
			return index
		})
	}
}
