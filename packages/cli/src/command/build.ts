import { bold, green } from '@/console'
import { Context } from '@/context'
import { BuildOptions } from '@/types.ts'
import { buildReport } from '@/vite/build-report'
import { slideLoaderPlugin } from '@/vite/loaders'

import { decko } from '@deckomd/decko'
import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'

import { existsSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import path from 'node:path'
import { InlineConfig, build as viteBuild } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const ENTRY_FILE_NAMES = '[name]-[hash].js'
const CHUNK_FILE_NAMES = 'assets/chunk-[hash].js'
const ASSETS_FILE_NAMES = 'assets/[name]-[hash][extname]'
const CSS_FILE_NAMES = 'assets/styles-[hash][extname]'
const INDEX_HTML = 'index.html'

const INDEX_ENTRY = { index: INDEX_HTML }
const LOG_HEAD = bold(green('[BUILD]'))

export async function build(ctx: Context, options: BuildOptions) {
	const markdowns = ctx.single ? [] : ctx.markdowns()
	const includeIndex = ctx.single != null || options.includeIndex

	console.log(LOG_HEAD, `mode ${options.buildMode}`)
	console.log(LOG_HEAD, `Building...`)
	const start = performance.now()

	try {
		// clear output directory
		if (existsSync(options.outDir)) await rm(options.outDir, { recursive: true })
		if (options.buildMode === 'shared') {
			await buildShared(ctx, includeIndex, markdowns, options)
		} else {
			await buildStandalone(ctx, includeIndex, markdowns, options)
		}

		const seconds = ((performance.now() - start) / 1000).toFixed(2)
		console.log('\n', LOG_HEAD, `Done in ${seconds}s`)
	} catch (e) {
		console.error(LOG_HEAD, e)
		process.exitCode = 1
	}
}

async function buildShared(ctx: Context, includeIndex: boolean, markdowns: string[], options: BuildOptions) {
	const input = {
		...(includeIndex && INDEX_ENTRY),
		...Object.fromEntries(
			markdowns.map((m) => {
				return [path.posix.join(m, 'index'), path.posix.join(m, INDEX_HTML)]
			})
		)
	}
	await viteBuild(createInlineConfig(ctx, input, options))
}

async function buildStandalone(ctx: Context, includeIndex: boolean, markdowns: string[], options: BuildOptions) {
	if (includeIndex) {
		await viteBuild(createInlineConfig(ctx, INDEX_ENTRY, options))
	}

	for (const m of markdowns) {
		await viteBuild(
			createInlineConfig(ctx.withSingle(m), INDEX_ENTRY, {
				...options,
				outDir: path.resolve(ctx.root, options.outDir, m)
			})
		)
	}
}

function createInlineConfig(ctx: Context, input: Record<string, string>, options: BuildOptions): InlineConfig {
	const { buildMode, outDir } = options
	const codeSplit = buildMode !== 'single-file'

	const config: InlineConfig = {
		configFile: false,
		plugins: [
			buildReport(),
			slideLoaderPlugin(ctx),
			tailwindcss(),
			svelte({
				extensions: ['.svelte', '.md'],
				preprocess: [decko({ extension: '.md' }), vitePreprocess()]
			}),
			buildMode === 'single-file' &&
				viteSingleFile({ useRecommendedBuildConfig: false, removeViteModuleLoader: true })
		],
		base: buildMode === 'isolated' ? './' : '/',
		logLevel: 'error',
		build: {
			outDir,
			emptyOutDir: false,
			cssCodeSplit: codeSplit,
			assetsInlineLimit: 0,
			reportCompressedSize: false,
			rolldownOptions: {
				input,
				output: {
					codeSplitting: codeSplit,
					entryFileNames: ENTRY_FILE_NAMES,
					chunkFileNames: CHUNK_FILE_NAMES,
					assetFileNames: ({ names }: { names: string[] }) => {
						return names[0].endsWith('.css') ? CSS_FILE_NAMES : ASSETS_FILE_NAMES
					}
				}
			}
		}
	}

	return config
}
