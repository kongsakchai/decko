import path from 'node:path'

import { VirtualContent } from './types.js'

export const PRINT_PREFIX = 'decko:print/'
export const PRINT_SUFFIX = '.svelte'

export function createPrintModuleId(id: string) {
	return path.posix.join(PRINT_PREFIX, id + PRINT_SUFFIX)
}

export const virtualPrint: VirtualContent = (ctx) => {
	const markdown = ctx.single ?? ctx.data?.markdown
	if (!markdown) return `<h1>404</h1>`
	return [
		`<script lang="ts">`,
		`import { PrintPage } from '@deckomd/decko/pages'`,
		`import Slide, { data } from '${markdown}'`,
		`</script>`,
		`<PrintPage slide={Slide} data={data} printAPI="/api/print"/>`
	].join('\n')
}
