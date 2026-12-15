import path from 'node:path'

import { VirtualContent } from './types.js'

export const EXPLORER_ID = 'decko:explorer.svelte'

export const virtualExplorer: VirtualContent = (ctx) => {
	const title = path.basename(ctx.data.title ?? ctx.parent)
	return [
		`<script lang="ts">`,
		`import { ExplorerPage } from '@deckomd/decko/pages'`,
		`const contents: string[] = ${JSON.stringify(ctx.markdowns())}`,
		`</script>`,
		`<ExplorerPage title="${title}" files={contents} pdfPath="/print"/>`
	].join('\n')
}
