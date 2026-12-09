import path from 'node:path'

import { resolveUser, userCwd } from './paths.ts'
import { BuildOptions } from './types.ts'

export function resolveBuildMode(single: boolean, isolated: boolean): BuildOptions['buildMode'] {
	if (single) return 'single-file'
	if (isolated) return 'isolated'
	return 'shared'
}

export function resolveOutDir(root: string, output: string, fallback = 'dist') {
	const resolved = path.resolve(root, output)
	// check output is not root and is not parent of root
	if (resolved !== userCwd && root.startsWith(resolved)) return resolved
	return resolveUser(fallback)
}
