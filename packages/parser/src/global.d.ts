import 'mdast'
import 'mdast-util-from-markdown'
import 'micromark-util-types'

import { Attribute, ParserContext } from './types.js'

declare module 'micromark-util-types' {
	interface TokenTypeMap {
		highlightSequenceTemp: 'highlightSequenceTemp'
		highlightSequence: 'highlightSequence'
		highlight: 'highlight'

		subscriptSequenceTemp: 'subscriptSequenceTemp'
		subscriptSequence: 'subscriptSequence'
		subscript: 'subscript'

		superscriptSequenceTemp: 'superscriptSequenceTemp'
		superscriptSequence: 'superscriptSequence'
		superscript: 'superscript'

		container: 'container'
		containerName: 'containerName'
		containerSequence: 'containerSequence'
		containerAttribute: 'containerAttribute'
		containerContent: 'containerContent'

		attributeBlock: 'attributeBlock'
		attributeBlockSequence: 'attributeBlockSequence'

		attribute: 'attribute'
		attributeSequence: 'attributeSequence'
		attributeKey: 'attributeKey'
		attributeValue: 'attributeValue'
		attributeValueData: 'attributeValueData'
		attributeClass: 'attributeClass'
		attributeId: 'attributeId'
		attributeMarker: 'attributeMarker'
		attributeExpression: 'attributeExpression'

		attributeImage: 'attributeImage'
	}
}

declare module 'mdast' {
	interface Node {
		indexGroup?: number
	}

	// interface Data {
	// 	hExpression?: string[]
	// }

	interface RootContentMap {
		highlight: Node & {
			type: 'highlight'
			children: import('mdast').RootContentMap[]
			data: {
				hName: 'mark'
			}
		}
		sub: Node & {
			type: 'sub'
			children: import('mdast').RootContentMap[]
			data: {
				hName: 'sub'
			}
		}
		sup: Node & {
			type: 'sup'
			children: import('mdast').RootContentMap[]
			data: {
				hName: 'sup'
			}
		}
		attributeBlock: Node & {
			type: 'attributeBlock'
			value: string
			attr: Attribute
		}
		container: Node & {
			type: 'container'
			children: import('mdast').RootContentMap[]
			data: {
				hName: string
				hProperties: Attribute
			}
		}
		image: Node & {
			processed: boolean
		}
	}

	interface ImageData {
		processed?: boolean
	}
}

declare module 'mdast-util-from-markdown' {
	interface CompileData {
		attr: Attribute
		exp: string[]
		class: string[]
		id: string[]
		key?: string
	}
}

declare module 'vfile' {
	interface VFile {
		context: ParserContext
	}
}
