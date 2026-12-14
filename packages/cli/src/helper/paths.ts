import { createHash } from 'node:crypto'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { IGNORED_DIRS, WATCH_EXTENSIONS } from '../const.js'

export const isIgnoredPath = (file: string) => {
	const parts = file.split(/[\\/]+/)
	return parts.some((part) => part.startsWith('.') || IGNORED_DIRS.has(part))
}

export const isWatchedFile = (file: string) => WATCH_EXTENSIONS.has(path.extname(file).toLowerCase())

export interface ResolvedPath {
	absolute: string
	relative: string
}

export const userCwd = process.cwd()

export const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export const resolveUser = (...segments: string[]) => path.resolve(userCwd, ...segments)

export const resolveInsideRoot = (absoluteRoot: string, absolute: string): ResolvedPath | undefined => {
	if (!path.isAbsolute(absoluteRoot) || !path.isAbsolute(absolute)) {
		throw new Error('resolveInsideRoot requires absolute paths')
	}
	const relative = path.relative(absoluteRoot, absolute)
	const outside = relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)
	return outside ? undefined : { absolute, relative }
}

export const resolveSource = (root: string, parent: string, src: string): ResolvedPath | undefined => {
	//remove first separator when looklike absolute
	const stripped = src.replace(/^[/\\]+/, '')

	const candidates = path.isAbsolute(src)
		? [path.resolve(src), path.resolve(parent, stripped)]
		: [path.resolve(parent, stripped)]

	for (const candidate of candidates) {
		const inside = resolveInsideRoot(root, candidate)
		if (inside) return isIgnoredPath(inside.relative) ? undefined : inside
	}
	return undefined
}

export const toSystemPath = (url: string) => {
	return url.replaceAll(/\//g, path.sep)
}

export const toPosixPath = (systemPath: string) => {
	return systemPath.replaceAll(/\\/g, '/')
}

/**
 * Vite normally keeps its cache next to the installed package. That shared
 * location makes every deck reuse (and re-optimize) the same cache, and on
 * Windows it can sit inside a directory antivirus scans. Give each deck its
 * own cache under the OS temp directory instead.
 */
export const resolveViteCacheDir = (root: string) => {
	const key = process.platform === 'win32' ? root.toLowerCase() : root
	const digest = createHash('sha1').update(key).digest('hex').slice(0, 16)
	return path.join(os.tmpdir(), 'decko-vite', digest)
}
