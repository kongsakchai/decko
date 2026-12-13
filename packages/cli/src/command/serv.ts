import { Context } from '@/context.js'
import { bold, cyan, green } from '@/helper/console.js'
import { ServerOptions } from '@/types.js'
import { viteDecko } from '@/vite/index.js'

import { decko } from '@deckomd/decko'
import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'

import type { InlineConfig } from 'vite'
import { createServer as createViteServer, searchForWorkspaceRoot } from 'vite'

const LOG_HEAD = bold(green('[DEV]'))

export async function createServer(ctx: Context, options: ServerOptions) {
	const inlineConfig: InlineConfig = {
		configFile: false,
		plugins: [
			...viteDecko(ctx),
			tailwindcss(),
			svelte({
				extensions: ['.svelte', '.md'],
				preprocess: [decko({ extension: '.md' }), vitePreprocess()]
			})
		],
		server: {
			port: options?.port,
			strictPort: options?.port != null,
			fs: { allow: [searchForWorkspaceRoot(process.cwd()), ctx.root] }
		},
		logLevel: 'error',
		clearScreen: false
	}

	const server = await createViteServer(inlineConfig)
	await server.listen()

	const url = server.resolvedUrls?.local[0] ?? `http://localhost:${server.config.server.port}`
	if (!options?.quiet) {
		console.log(LOG_HEAD, `Start server listened at ${cyan(url)}`)
	}
	return { server, url }
}
