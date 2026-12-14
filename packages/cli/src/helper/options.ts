import path from 'node:path'

import { BuildOptions } from '../types.js'
import { yellow } from './console.js'

export function resolveBuildMode(single: boolean, isolated: boolean): BuildOptions['buildMode'] {
	if (single) return 'single-file'
	if (isolated) return 'isolated'
	return 'shared'
}

export function resolveOutDir(root: string, output: string, fallback = 'dist') {
	const resolved = path.resolve(root, output)
	// Ensure the output directory is not the root directory or one of its parent directories.
	if (resolved !== root && resolved.startsWith(root)) return resolved

	console.warn(
		yellow('[WARN]'),
		'Invalid outDir: cannot be the root directory or a parent directory of the root. Falling back to the default output directory.'
	)
	return path.resolve(root, fallback)
}
