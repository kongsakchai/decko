import { asciiAlpha, asciiAlphanumeric, markdownLineEnding, markdownLineEndingOrSpace } from 'micromark-util-character'
import { htmlBlockNames, htmlRawNames } from 'micromark-util-html-tag-name'
import { codes, types } from 'micromark-util-symbol'
import type { Code, Construct, Effects, Extension, State, TokenizeContext } from 'micromark-util-types'

import { nonLazyPartialTokenizer, partialBlankLineTokenizer } from './line.js'

// Fallback HTML flow for component/custom-element tags.
// Standard HTML blocks are handled by micromark's built-in htmlFlow first;
// `add: 'after'` lets this run only when the built-in construct rejects a tag.

const componentFlowTokenizer: Construct = {
	concrete: true,
	add: 'after',
	name: 'component-flow',
	tokenize(this: TokenizeContext, effects: Effects, ok: State, nok: State): State {
		let tagName: number[] = []
		const isInterrupt = this.interrupt
		const isLazy = () => this.parser.lazy[this.now().line]

		function start(code: Code) {
			effects.enter(types.htmlFlow)
			effects.enter(types.htmlFlowData)
			effects.consume(code)
			return open
		}

		// Open - check after `<`
		function open(code: Code): State | undefined {
			if (code !== codes.slash) return openTagName(code)
			effects.consume(code)
			return openTagName
		}

		function openTagName(code: Code): State | undefined {
			if (code == null || !asciiAlpha(code)) return nok(code)
			tagName = [code]
			effects.consume(code)
			return tagNameState
		}

		function tagNameState(code: Code): State | undefined {
			if (
				code === codes.greaterThan ||
				code === codes.slash ||
				code === codes.eof ||
				markdownLineEndingOrSpace(code)
			) {
				const name = String.fromCodePoint(...tagName)
				const lower = name.toLowerCase()
				const first = tagName[0] as number
				const isComponent = first >= codes.uppercaseA && first <= codes.uppercaseZ
				const isCustomElement = tagName.includes(codes.dash)
				if (
					htmlRawNames.includes(lower) ||
					htmlBlockNames.includes(lower) ||
					(!isComponent && !isCustomElement)
				) {
					return nok(code)
				}

				// Do not support complete HTML when interrupting (CommonMark 4.6 "HTML blocks"):
				// types 1–6 may interrupt a paragraph, but type 7 (a complete tag like
				// `<span>`, `<Component />`) may not.
				// e.g. `hello, markdown\n<span>text</span>` stays inside the paragraph:
				//   <p>hello, markdown\n<span>text</span></p>
				// Exception per 5.1/5.2 "Laziness": laziness only applies to paragraph
				// continuation text, so on a lazy line (no `>` / list marker) the complete
				// tag can interrupt and becomes its own HTML block:
				// e.g. `> hello, markdown\n<span>text</span>`:
				//   <blockquote>\n<p>hello, markdown</p>\n</blockquote>\n<span>text</span>
				if (isInterrupt && !isLazy()) return nok(code)
				return more(code)
			}

			// Continue tag name
			if (code != null && (code === codes.dash || asciiAlphanumeric(code))) {
				tagName.push(code)
				effects.consume(code)
				return tagNameState
			}
			return nok(code)
		}

		function end(code: Code) {
			effects.exit(types.htmlFlowData)
			return done(code)
		}

		function done(code: Code) {
			effects.exit(types.htmlFlow)
			return ok(code)
		}

		function more(code: Code): State | undefined {
			if (isInterrupt) return ok(code)
			if (code === codes.eof) return end(code)

			if (markdownLineEnding(code)) {
				effects.exit(types.htmlFlowData)
				return effects.check(partialBlankLineTokenizer, done, checkNonLazy)(code)
			}

			effects.consume(code)
			return more
		}

		// check non lazy line
		// non lazy: continua
		// lazy: done
		function checkNonLazy(code: Code) {
			return effects.attempt(nonLazyPartialTokenizer, checkNextLine, done)(code)
		}

		function checkNextLine(code: Code) {
			effects.enter(types.htmlFlowData)
			return more(code)
		}

		return start
	}
}

export const componentFlow: Extension = {
	flow: {
		[codes.lessThan]: componentFlowTokenizer
	}
}
