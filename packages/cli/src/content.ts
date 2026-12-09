import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

import { IGNORED_DIRS } from './paths.js'

const isHidden = (name: string) => name.startsWith('.')

const isSkippedDir = (name: string) => isHidden(name) || IGNORED_DIRS.has(name)

const toRelativePath = (root: string, dir: string, name: string) => {
	return path.relative(root, path.join(dir, name)).split(path.sep).join('/')
}

export function findMarkdowns(root: string) {
	const markdowns: string[] = []

	const find = (dir: string) => {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			if (isHidden(entry.name)) continue

			if (entry.isDirectory()) {
				if (!isSkippedDir(entry.name)) find(path.join(dir, entry.name))
				continue
			}

			if (entry.isFile() && entry.name.endsWith('.md')) {
				markdowns.push(toRelativePath(root, dir, entry.name))
			}
		}
	}

	find(root)
	return markdowns
}

export const readMarkdown = (src: string): string | undefined => {
	if (!src.endsWith('.md')) return undefined
	if (!existsSync(src)) return undefined
	return readFileSync(src, { encoding: 'utf-8' })
}
