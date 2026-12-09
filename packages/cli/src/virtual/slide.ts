import path from 'node:path'

import { VirtualContent } from './types.js'

export const SLIDE_PREFIX = 'decko:slide/'
export const SLIDE_SUFFIX = '.svelte'

export function createSlideModuleId(id: string) {
	return path.posix.join(SLIDE_PREFIX, id + SLIDE_SUFFIX)
}

export const virtualSlide: VirtualContent = (ctx) => {
	const markdown = ctx.single ?? ctx.data?.markdown
	if (!markdown) return `<h1>404</h1>`
	return [
		`<script lang="ts">`,
		`import { SlidePage } from '@deckomd/decko/pages'`,
		`import Slide, { data } from '${markdown}'`,
		`</script>`,
		`<SlidePage slide={Slide} data={data} />`
	].join('\n')
}
