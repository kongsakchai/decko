import type { Data } from '@deckomd/parser'

import type { SlideData } from '../types.js'
import { mergeStr } from '../utils.js'

export interface PageOptions {
	layout?: string
	class?: string
	style?: string
	background?: string
	pageNumber?: number
	split?: string
}

export function pageContent(content: string, page: number, opts: PageOptions = {}) {
	const className = opts.class ? `class="slide-layout ${opts.class}"` : 'class="slide-layout"'
	const style = opts.style ? `style="${opts.style}"` : ''
	const layout = opts.layout || 'default'

	const disableRules = ['<!-- svelte-ignore a11y_no_noninteractive_tabindex -->']
	const pages = [
		`{#if page === ${page} || showAll}`,
		`<section class='slide' class:show-all={showAll}  data-page='${page}'   transition:fade={{duration:100}}>`,
		`<div ${className} ${style} layout='${layout}'> `,
		opts.split ? `<div class="split" style="${opts.split}">${content}</div>` : content,
		opts.background ? `<div class='slide-background' style='${opts.background}'></div>` : '',
		opts.pageNumber ? `<div class="slide-page-number">${opts.pageNumber}</div>` : '',
		`</div>`,
		`</section>`,
		`{/if}`
	]

	return mergeStr('\n', ...disableRules, ...pages)
}

interface StyleOptions {
	styles: string[]
}

export function styleContent(opts: StyleOptions) {
	if (opts.styles.length === 0) return ''

	const styles = [
		'<style lang="postcss">',
		'@reference "tailwindcss";',
		'@reference "@deckomd/decko/decko.css";',
		...opts.styles,
		'</style>'
	]

	return mergeStr('\n', ...styles)
}

interface ScriptOptions {
	slideData: SlideData
	scripts: string[]
	data: Data
	imports: string[]
}

export function scriptContent(opts: ScriptOptions) {
	const imports: string[] = []
	const runs: string[] = []

	// // svelte - auto remove when don't use
	imports.push(
		`import {blur,crossfade,draw,fade,fly,scale,slide as slide } from 'svelte/transition'`,
		`import { stepClass } from '@deckomd/decko/logic/step'`,
		'import { registerCopyCode } from "@deckomd/decko/logic/copy-code"',
		`import { CodeStepBlock } from "@deckomd/decko/components"`,
		...opts.imports
	)

	if (opts.data.hasCode) {
		runs.push('registerCopyCode()')
	}

	const scripts = [
		`<script lang="ts" module>`,
		`export const data = ${JSON.stringify(opts.slideData)}`,
		`</script>`,
		`<script lang="ts">`,
		...imports,
		...runs,
		`let { page=$bindable(),step=$bindable(),showAll,slideScale} = $props()`,
		...opts.scripts,
		'</script>'
	]

	return mergeStr('\n', ...scripts)
}
