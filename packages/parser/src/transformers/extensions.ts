import type { Node, Parent, Root } from 'mdast'
import type { Transformer } from 'unified'
import { visitParents } from 'unist-util-visit-parents'

import { Attribute, Extension, ExtensionContext, ExtensionOptions, ParserContext, PostExtension } from '../types.js'

function createContext(ctx: ParserContext, root: Root, node: Node, parent: Parent[]): ExtensionContext {
	node.data ??= { hProperties: {} }
	node.data.hProperties ??= {}

	return {
		root,
		node,
		parents: parent,
		nodeAttrs: node.data.hProperties as Attribute,
		parser: ctx,
		currentSlide: ctx.slides[node.indexGroup ?? 0]
	}
}

export function extensionsTransform(options?: ExtensionOptions): Transformer {
	const extensions: Extension[] = options?.extensions ?? []
	const postExtensions: PostExtension[] = options?.postExtensions ?? []

	return (tree, vfile) => {
		const ctx = vfile.context as ParserContext
		const root = tree as Root
		const postQueue: { apply: Extension; ctx: ExtensionContext }[] = []

		visitParents(root, (node, ancestors) => {
			if (ancestors.length == 0) return

			const attrCtx = createContext(ctx, root, node, ancestors)
			for (const process of extensions) {
				process(attrCtx)
			}

			for (const post of postExtensions) {
				if (post.when(attrCtx)) postQueue.push({ ctx: attrCtx, apply: post.extension })
			}
		})

		for (const post of postQueue) {
			post.apply(post.ctx)
		}
	}
}
