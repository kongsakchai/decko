import { existsSync, statSync } from 'node:fs'
import path from 'node:path'

import { findMarkdowns, readMarkdown } from './helper/content.js'
import type { ResolvedPath as RootPath } from './helper/paths.js'
import { resolveInsideRoot, resolveSource, resolveUser } from './helper/paths.js'

export interface ResolvedPath extends RootPath {
	isFile: boolean
	isExists: boolean
}

export interface Context {
	readonly root: string
	readonly parent: string
	readonly single?: string
	data: Record<string, string>
	markdowns(): string[]
	invalidateMarkdowns(): void
	read(src: string): string | undefined
	resolvePath(src: string): ResolvedPath | undefined
	withSingle(single: string): Context
}

export interface ContextOptions {
	data?: Record<string, string>
	root?: string
	noEmpty?: boolean
}

export function createContext(input: string, opts: ContextOptions = {}): Context {
	const target = resolveUser(input)
	if (!existsSync(target)) {
		throw new Error(`Path does not exist: ${target}`)
	}

	const isSingle = statSync(target).isFile()
	const parent = isSingle ? path.dirname(target) : target

	const root = opts.root ? resolveUser(opts.root) : parent
	if (opts.root && !resolveInsideRoot(root, target)) {
		throw new Error(`Source is not inside the root directory.\n  source: ${target}\n  root:   ${root}`)
	}

	let markdownsCache: string[] | undefined = findMarkdowns(parent)

	if (opts.noEmpty && markdownsCache.length == 0) {
		throw new Error('markdown file not found!')
	}

	return {
		get root() {
			return root
		},
		get parent() {
			return parent
		},
		get single() {
			return isSingle ? path.basename(target) : undefined
		},
		data: { ...opts.data },
		markdowns: () => {
			markdownsCache ??= findMarkdowns(parent)
			return markdownsCache
		},
		invalidateMarkdowns: () => {
			markdownsCache = undefined
		},
		read: (src) => {
			const resolved = resolveSource(root, parent, src)
			if (!resolved) return undefined
			return readMarkdown(resolved.absolute)
		},
		resolvePath(src) {
			const resolved = resolveSource(root, parent, src)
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
