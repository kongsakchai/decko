import stringify from 'rehype-stringify'
import remarkGemoji from 'remark-gemoji'
import remarkGfm from 'remark-gfm'
import markdown from 'remark-parse'
import remark2Rehype from 'remark-rehype'
import { unified } from 'unified'

import { deckoExtension } from './extensions/index.js'
import { imageHandler, linkHandler } from './handler/index.js'
import { svelteExpressionTransformer } from './html/index.js'
import { PAGE_BREAK_KEY, TransformOptions, applyTransformers, parseYAML } from './transformers/index.js'
import type { Directive, ParserContext, SlideInfo, SlideResult } from './types.js'

export type Options = TransformOptions

function setupProcessor(options?: Options) {
	const mdastTransform = unified()
		.use(markdown)
		.use(remarkGemoji)
		.use(remarkGfm, { singleTilde: false })
		.use(deckoExtension)

	applyTransformers(mdastTransform, { ...options })

	const hastTransform = mdastTransform.use(remark2Rehype, {
		allowDangerousHtml: true,
		handlers: { image: imageHandler, link: linkHandler }
	})

	return hastTransform.use(svelteExpressionTransformer).use(stringify, {
		allowDangerousHtml: true,
		allowDangerousCharacters: true,
		collapseEmptyAttributes: true
	})
}

export function createSlideParser(options?: Options) {
	const parser = setupProcessor(options)

	async function parse(markdown: string, data?: Directive): Promise<SlideResult> {
		const context: ParserContext = {
			slides: [{ startAt: 0 }],
			style: [],
			script: [],
			data: {}
		}

		const parsed = await parser.process({ value: markdown, context })
		return covertSlideResult(context, parsed.toString(), data)
	}

	return { parse }
}

function covertSlideResult(ctx: ParserContext, str: string, data?: Directive): SlideResult {
	const slideInfo: SlideInfo[] = str.split(PAGE_BREAK_KEY).map((content, index) => {
		const slide = ctx.slides[index]
		data = { ...data, ...slide.global }
		return {
			index,
			content,
			directive: { ...structuredClone(data), ...slide.directive },
			note: slide.note
		}
	})

	return {
		slides: slideInfo,
		script: ctx.script,
		style: ctx.style,
		data: ctx.data
	}
}

const FRONT_MATTER = /^---\r?\n([\s\S]*?)---/

export function extractFrontmatter(markdown: string) {
	const match = FRONT_MATTER.exec(markdown)
	if (!match) return { body: markdown, metadata: {} }

	const metadata = parseYAML(match[1])
	const body = markdown.slice(match[0].length).trim()

	return { metadata, body }
}
