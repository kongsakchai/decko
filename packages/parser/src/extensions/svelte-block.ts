import { asciiAlpha, markdownLineEnding, markdownLineEndingOrSpace } from 'micromark-util-character'
import { codes, types } from 'micromark-util-symbol'
import type { Code, Construct, Effects, Extension, State, TokenizeContext } from 'micromark-util-types'

import { nonLazyPartialTokenizer } from './line.js'
import { createScopeResolver } from './scope.js'

const NUMBER_SIGN_BLOCK = new Set(['if', 'each', 'key', 'await', 'snippet'])
const COLON_BLOCK = new Set(['else', 'then', 'catch', 'final'])
const SLASH_BLOCK = new Set(['if', 'each', 'await', 'key', 'snippet'])
const AT_SIGN_BLOCK = new Set(['render', 'html', 'const', 'debug'])
const KEYWORD_BLOCK = new Set(['const', 'let'])

const PREFIX_MAPPING: Record<number, Set<string>> = {
	[codes.numberSign]: NUMBER_SIGN_BLOCK,
	[codes.colon]: COLON_BLOCK,
	[codes.slash]: SLASH_BLOCK,
	[codes.atSign]: AT_SIGN_BLOCK
}

// Tokenize

const svelteBlockTokenizer: Construct = {
	name: 'logic-block',
	concrete: true,
	tokenize(this: TokenizeContext, effects: Effects, ok: State, nok: State) {
		let tagNameBuffer: number[] = []
		let tagSet: Set<string> | null = null

		const scope = createScopeResolver()
		const isInterrupt = () => this.interrupt

		// Entry

		function start(code: Code) {
			effects.enter(types.htmlFlow)
			effects.enter(types.htmlFlowData)
			effects.consume(code) // `{`
			return open
		}

		function open(code: Code) {
			if (code === codes.eof || markdownLineEndingOrSpace(code)) return nok(code)

			if (asciiAlpha(code)) {
				tagSet = KEYWORD_BLOCK
				tagNameBuffer = [code]
			} else {
				tagSet = PREFIX_MAPPING[code]
				tagNameBuffer = []
			}

			if (tagSet == null) return nok(code)
			effects.consume(code)
			return blockName
		}

		// Block name

		function blockName(code: Code) {
			if (code !== codes.eof && asciiAlpha(code)) {
				tagNameBuffer.push(code)
				effects.consume(code)
				return blockName
			}
			if (markdownLineEndingOrSpace(code) || code === codes.rightCurlyBrace) {
				return closeBlockName(code)
			}
			return nok(code)
		}

		function closeBlockName(code: Code) {
			const name = String.fromCodePoint(...tagNameBuffer).toLowerCase()
			if (!tagSet?.has(name)) return nok(code)
			return isInterrupt() ? ok(code) : more(code)
		}

		// Body

		function more(code: Code) {
			if (code === codes.eof) return nok(code)

			if (scope.depth === 0 && code === codes.rightCurlyBrace) {
				effects.consume(code)
				return beforeClose
			}
			if (markdownLineEnding(code)) {
				effects.exit(types.htmlFlowData)
				return checkNonLazy(code)
			}
			scope.resolve(code)
			effects.consume(code)
			return more
		}

		function beforeClose(code: Code) {
			if (code === codes.eof || markdownLineEnding(code)) {
				effects.exit(types.htmlFlowData)
				return done(code)
			}
			effects.consume(code)
			return beforeClose
		}

		// Exit

		function done(code: Code) {
			effects.exit(types.htmlFlow)
			return ok(code)
		}

		// Multi-line

		function checkNonLazy(code: Code) {
			return effects.attempt(nonLazyPartialTokenizer, checkNextLine, done)(code)
		}

		function checkNextLine(code: Code) {
			if (code === codes.eof || markdownLineEnding(code)) return checkNonLazy(code)
			effects.enter(types.htmlFlowData)
			return more(code)
		}

		return start
	}
}

export const svelteBlock: Extension = {
	flow: { [codes.leftCurlyBrace]: svelteBlockTokenizer }
}
