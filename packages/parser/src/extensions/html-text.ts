import { asciiAlpha, asciiAlphanumeric, markdownLineEnding, markdownLineEndingOrSpace } from 'micromark-util-character'
import { codes, types } from 'micromark-util-symbol'
import type { Code, Construct, Effects, Extension, State, TokenizeContext } from 'micromark-util-types'

import { partialBlankLineTokenizer } from './line.js'
import { createScopeResolver } from './scope.js'

// Inline HTML fallback for opening tags with Svelte syntax that built-in
// htmlText cannot parse. Keep this before the built-in construct: built-in
// htmlText can accept a truncated prefix such as `<div class={a >`.

const htmlTextTokenizer: Construct = {
	name: 'html-text',
	tokenize(this: TokenizeContext, effects: Effects, ok: State, nok: State): State {
		const scope = createScopeResolver()
		return start

		function start(code: Code) {
			effects.enter(types.htmlText)
			effects.enter(types.htmlTextData)
			effects.consume(code)
			return open
		}

		function open(code: Code): State | undefined {
			if (code == null || !asciiAlpha(code)) return nok(code)
			effects.consume(code)
			return tagName
		}

		function tagName(code: Code): State | undefined {
			if (
				code === codes.greaterThan ||
				code === codes.slash ||
				code === codes.eof ||
				markdownLineEndingOrSpace(code)
			) {
				return more(code)
			}
			if (code != null && (code === codes.dash || asciiAlphanumeric(code))) {
				effects.consume(code)
				return tagName
			}
			return nok(code)
		}

		function end(code: Code) {
			effects.consume(code)
			effects.exit(types.htmlTextData)
			return done
		}

		function more(code: Code): State | undefined {
			if (code === codes.eof) return nok(code)
			if (scope.depth === 0 && code === codes.slash) {
				effects.consume(code)
				return completeEnd
			}
			if (scope.depth === 0 && code === codes.greaterThan) return end(code)
			if (markdownLineEnding(code)) {
				effects.exit(types.htmlTextData)
				return effects.check(partialBlankLineTokenizer, done, startNextLine)(code)
			}
			scope.resolve(code)
			effects.consume(code)
			return more
		}

		function completeEnd(code: Code) {
			return code === codes.greaterThan ? end(code) : nok(code)
		}

		function startNextLine(code: Code) {
			effects.enter(types.lineEnding)
			effects.consume(code)
			effects.exit(types.lineEnding)
			effects.enter(types.htmlTextData)
			return more
		}

		function done(code: Code) {
			effects.exit(types.htmlText)
			return ok(code)
		}
	}
}

export const htmlText: Extension = {
	text: {
		[codes.lessThan]: htmlTextTokenizer
	}
}
