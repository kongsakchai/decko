import { Context } from '@/context'
import { virtualRoutes } from '@/virtual'

import path from 'node:path'
import type { Plugin } from 'vite'

function resolveFile(ctx: Context, id: string, importer?: string) {
	if (!id) return undefined

	if (importer && /^\.{1,2}[/\\]/.test(id)) {
		const parent = ctx.resolvePath(importer)
		const base = parent?.isFile ? path.dirname(parent.absolute) : ctx.root
		return ctx.resolvePath(path.resolve(base, id))
	}

	return ctx.resolvePath(id)
}

export function slideLoaderPlugin(ctx: Context): Plugin {
	return {
		name: 'decko-loader',
		resolveId(id, importer) {
			const route = virtualRoutes.some((m) => m.match(id))
			if (route) return id

			// handle asset files
			const resolved = resolveFile(ctx, id, importer)
			if (resolved?.isFile && resolved.isExists) {
				return resolved.absolute
			}

			return null
		},
		async load(id) {
			const route = virtualRoutes.find((m) => m.match(id))
			if (route) {
				const data = route.extract(id)
				return await route.content({ ...ctx, data: { ...ctx.data, ...data } })
			}
		}
	}
}
