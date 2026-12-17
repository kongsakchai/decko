import { createSlideParser, extractFrontmatter } from '@deckomd/parser'

import type { PreprocessorGroup } from 'svelte/compiler'

import { alerts } from './transforms/alerts.js'
import { assetsLinkExtension, getAssetImports } from './transforms/assets.js'
import { toBackgroundStyles } from './transforms/background.js'
import { codeContainer, codeHighlighter } from './transforms/code.js'
import { pageContent, scriptContent, styleContent } from './transforms/contents.js'
import { headingExtension } from './transforms/heading.js'
import { resolvePaginate } from './transforms/paginate.js'
import { splitContainerExtension, toSplitStyles } from './transforms/split.js'
import { stepExtension } from './transforms/step.js'
import { toStyles } from './transforms/styles.js'
import { getCSSImports, getThemeImports } from './transforms/themes.js'
import { hoistExtension } from './transforms/tree.js'
import type { Options, SlideData } from './types.js'
import { asNumber, asString } from './utils.js'

export function decko(options?: Options): PreprocessorGroup {
	const parser = createSlideParser({
		codeContainer: codeContainer,
		codeHighlighter: codeHighlighter,
		extensions: [stepExtension, splitContainerExtension, assetsLinkExtension, headingExtension],
		postExtension: [hoistExtension],
		customAlerts: alerts
	})

	const parse = async (markdown: string) => {
		const { body, metadata } = extractFrontmatter(markdown)
		const slide = await parser.parse(body, metadata)

		const slideData: SlideData = {
			...metadata,
			title: asString(metadata.title, 'Decko'),
			pages: [],
			heading: slide.data.heading
		}

		let page = { show: false, current: 0 }
		const contents = slide.slides.map((slide) => {
			const directive = { ...slide.directive }
			page = resolvePaginate(directive.paginate, page.current)

			slideData.pages.push({
				page: slide.index + 1,
				note: slide.note,
				step: asNumber(directive.step)
			})

			return pageContent(slide.content, slide.index + 1, {
				pageNumber: page.show ? page.current : undefined,
				class: asString(directive.class),
				style: toStyles(directive),
				layout: asString(directive.layout, 'default'),
				background: toBackgroundStyles(directive),
				split: toSplitStyles(directive)
			})
		})

		const script = scriptContent({
			slideData: slideData,
			scripts: slide.script,
			data: slide.data,
			imports: [...getAssetImports(slide.data), ...getThemeImports(slideData), ...getCSSImports(slideData)]
		})

		const style = styleContent({ styles: slide.style })

		return [script, ...contents, style].join('\n')
	}

	return {
		name: 'decko',
		markup: async ({ content, filename }) => {
			if (filename?.endsWith(options?.extension || '.svelte.md')) {
				return { code: await parse(content) }
			}
		}
	}
}
