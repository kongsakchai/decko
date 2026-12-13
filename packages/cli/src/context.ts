import { existsSync, statSync } from 'node:fs'
import path from 'node:path'

import { findMarkdowns, readMarkdown } from './helper/content.js'
import type { ResolvedPath as RootPath } from './helper/paths.js'
import { resolveSource, resolveUser } from './helper/paths.js'

export interface ResolvedPath extends RootPath {
	isFile: boolean
	isExists: boolean
}

export interface Context {
	readonly root: string
	single?: string
	data?: Record<string, string>
	markdowns(): string[]
	invalidateMarkdowns(): void
	read(src: string): string | undefined
	resolvePath(src: string): ResolvedPath | undefined
	withSingle(single: string): Context
}

export function createContext(input: string, noEmpty: boolean = false): Context {
	const target = resolveUser(input)

	if (!existsSync(target)) {
		throw new Error(`Path does not exist: ${target}`)
	}

	const isSingle = statSync(target).isFile()
	const root = isSingle ? path.dirname(target) : target

	let markdownsCache: string[] | undefined = findMarkdowns(root)

	if (noEmpty && markdownsCache.length == 0) {
		throw new Error('markdown file not found!')
	}

	return {
		get root() {
			return root
		},
		single: isSingle ? path.basename(target) : undefined,
		markdowns: () => {
			markdownsCache ??= findMarkdowns(root)
			return markdownsCache
		},
		invalidateMarkdowns: () => {
			markdownsCache = undefined
		},
		read: (src) => {
			const resolved = resolveSource(root, src)
			if (!resolved) return undefined
			return readMarkdown(resolved.absolute)
		},
		resolvePath(src) {
			const resolved = resolveSource(root, src)
			if (!resolved) return undefined

			const exists = existsSync(resolved.absolute)
			const isFile = exists ? statSync(resolved.absolute).isFile() : false
			return { ...resolved, isFile, isExists: exists }
		},
		withSingle(single) {
			return { ...this, single: single }
		}
	}
}
