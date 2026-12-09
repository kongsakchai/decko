import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const IGNORED_DIRS = new Set(['node_modules', 'dist', 'coverage', 'out', 'dist_pdf'])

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

export const isIgnoredPath = (file: string) => {
	const parts = file.split(/[\\/]+/)
	return parts.some((part) => part.startsWith('.') || IGNORED_DIRS.has(part))
}

export const resolveSource = (root: string, src: string): ResolvedPath | undefined => {
	//remove first separator when looklike absolute
	const stripped = src.replace(/^[/\\]+/, '')

	const candidates = path.isAbsolute(src)
		? [path.resolve(src), path.resolve(root, stripped)]
		: [path.resolve(root, stripped)]

	for (const candidate of candidates) {
		const inside = resolveInsideRoot(root, candidate)
		if (inside) return isIgnoredPath(inside.relative) ? undefined : inside
	}
	return undefined
}

export const toSystemPath = (url: string) => {
	return url.split('/').join(path.sep)
}

export const toPosixPath = (systemPath: string) => {
	return systemPath.split(path.sep).join('/')
}
