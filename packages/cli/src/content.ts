import { Dirent, existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

const filterMarkdown = (d: Dirent<string>) => {
	return d.isFile() && d.name.endsWith('.md')
}

const toRelativePath = (root: string, d: Dirent<string>) => {
	return path.relative(root, path.join(d.parentPath, d.name)).split(path.sep).join('/')
}

const filterNonHiddenFile = (p: string) => {
	return !p.split('/').some((part) => part.startsWith('.'))
}

export function findMarkdowns(root: string) {
	return readdirSync(root, { recursive: true, encoding: 'utf-8', withFileTypes: true })
		.filter(filterMarkdown)
		.map((d) => toRelativePath(root, d))
		.filter(filterNonHiddenFile)
}

export const readMarkdown = (src: string): string | undefined => {
	if (!existsSync(src) || !src.endsWith('.md')) return undefined
	return readFileSync(src, { encoding: 'utf-8' })
}
