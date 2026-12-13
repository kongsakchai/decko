import { Context } from '@/context'
import { virtualEntryHTML } from '@/virtual/html'

import type { Plugin } from 'vite'

import { createAPI, printHandler } from './api.js'

export function slideServerPlugin(ctx: Context): Plugin {
	const api = createAPI()
	api.regis('POST', '/api/print', printHandler)

	return {
		name: 'decko-server',
		configureServer(server) {
			// Handle API
			server.middlewares.use(async (req, resp, next) => {
				const origin = server.resolvedUrls?.local[0]
				if (!origin) throw new Error('Server not ready')

				return api.handle(origin, req, resp, next)
			})

			// Handle Page
			server.middlewares.use(async (req, resp, next) => {
				const url = req.url || '/'
				const pathname = decodeURI(url.split('?')[0])
				const isMarkdown = pathname.endsWith('.md')
				const isApi = pathname.startsWith('/api')

				const isNavigation = req.headers['sec-fetch-dest'] === 'document'
				if (!isNavigation || isApi) {
					return next()
				}

				// handle assets file is not markdown
				const assets = ctx.resolvePath(pathname)
				if (!assets || (assets.isFile && !isMarkdown)) {
					return next()
				}

				const content = await virtualEntryHTML({ ...ctx, data: { module: pathname } })
				const newURL = isMarkdown ? pathname.slice(0, -3) + url.slice(pathname.length) : url
				const html = await server.transformIndexHtml(newURL, content)

				resp.statusCode = 200
				resp.setHeader('Content-Type', 'text/html; charset=utf-8')
				resp.end(html)
			})
		}
	}
}
