declare const __DECKO_VERSION__: string | undefined

export const VERSION = typeof __DECKO_VERSION__ === 'string' ? __DECKO_VERSION__ : '0.0.0-dev'

export const WATCH_EXTENSIONS = new Set(['.html', '.js', '.ts', '.css', '.md', '.svelte'])

export const WATCH_GLOB = `**/*.{${[...WATCH_EXTENSIONS].map((ext) => ext.slice(1)).join(',')}}`

export const IGNORED_DIRS = new Set(['node_modules', 'dist', 'coverage', 'out', 'dist_pdf'])
