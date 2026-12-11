import { Command } from 'commander'
import * as readline from 'node:readline'

import { build } from './command/build.js'
import { exportSlides } from './command/export.js'
import { createServer } from './command/serv.js'
import { bold, dim } from './console.js'
import { VERSION } from './const.js'
import { createContext } from './context.js'
import { resolveBuildMode, resolveOutDir } from './options.js'
import { pkgRoot } from './paths.js'

process.chdir(pkgRoot)
const program = new Command('🚀 Decko')

async function run(task: () => Promise<void>) {
	try {
		await task()
	} catch (e) {
		console.error(e)
		process.exitCode = 1
	}
}

function setupKeyboardShortcuts({ server }: Awaited<ReturnType<typeof createServer>>) {
	// Keyboard shortcuts are only available in an interactive terminal.
	if (!process.stdin.isTTY) return

	process.stdin.resume() // default mode is pause. must set to resume for binding
	process.stdin.setEncoding('utf8')

	readline.emitKeypressEvents(process.stdin) // consume event
	process.stdin.setRawMode(true) // process event when key is pressed without enter.

	console.log(dim('press'), bold('r'), dim('to restart the server'))
	console.log(dim('press'), bold('q'), dim('to quit'))
	process.stdin.on('keypress', async (_input, key) => {
		if (key.ctrl && key.name === 'c') {
			process.exit(0)
		}

		switch (key.name) {
			case 'r':
				await server.restart()
				console.log('Server restarted.')
				break

			case 'q':
				console.log('Shutting down...')

				try {
					await server.close()
				} finally {
					process.exit(0)
				}
		}
	})
}

program
	.command('export')
	.description('Build Markdown slide decks into PDF.')
	.argument('<src>', 'Path to a slide file or a directory of slides.')
	.option('-o, --outDir <dir>', 'Output directory.', 'dist_pdf')
	.action((src, options) =>
		run(async () => {
			const ctx = createContext(src, true)
			await exportSlides(ctx, {
				outDir: resolveOutDir(ctx.root, options.outDir, 'dist_pdf')
			})
		})
	)
	.showHelpAfterError()

program
	.command('build')
	.description('Build Markdown slide decks into static HTML.')
	.argument('<src>', 'Path to a slide file or a directory of slides.')
	.option('-o, --outDir <dir>', 'Output directory.', 'dist')
	.option('-i, --isolated', 'Build each deck separately, with its own JS/CSS chunks (nothing shared between decks).')
	.option('-s, --single', 'Bundle each deck into one self-contained HTML file (JS, CSS and assets inlined).')
	.option('--no-index', 'Skip generating the index page.')
	.action((src, options) =>
		run(async () => {
			const ctx = createContext(src, true)
			await build(ctx, {
				...options,
				includeIndex: options.index,
				outDir: resolveOutDir(ctx.root, options.outDir),
				mode: resolveBuildMode(options.single, options.isolated)
			})
		})
	)
	.showHelpAfterError()

program
	.command('serve')
	.description('Start the development server for Markdown slide decks.')
	.argument('<src>', 'Path to a slide file or slide directory.')
	.option('-p, --port <port>', 'Port for the development server.', '5173')
	.action((src, options) =>
		run(async () => {
			const ctx = createContext(src)
			const server = await createServer(ctx, options)
			setupKeyboardShortcuts(server)
		})
	)

program
	.name('decko')
	.version(VERSION)
	.description('Generate presentation slide decks from Markdown using Svelte.')
	.argument('<src>', 'Path to a slide file or slide directory.')
	.option('-p, --port <port>', 'Port for the development server.', '5173')
	.action((src, options) => {
		void run(async () => {
			const ctx = createContext(src)
			const server = await createServer(ctx, options)
			setupKeyboardShortcuts(server)
		})
	})
	.showHelpAfterError()

program.parse(process.argv)
