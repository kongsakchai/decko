import { Command } from 'commander'
import * as readline from 'node:readline'

import { installBrowser } from './command/browser.js'
import { build } from './command/build.js'
import { exportSlides } from './command/export.js'
import { createServer } from './command/serv.js'
import { VERSION } from './const.js'
import { createContext } from './context.js'
import { ERR_HEAD, bold, dim } from './helper/console.js'
import { resolveBuildMode, resolveOutDir } from './helper/options.js'
import { pkgRoot } from './helper/paths.js'

process.chdir(pkgRoot)
const program = new Command('🚀 Decko')

async function run(task: () => Promise<void>) {
	try {
		await task()
	} catch (e) {
		console.error(ERR_HEAD, e)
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

program.name('decko').version(VERSION).description('Generate presentation slide decks from Markdown using Svelte.')

program
	.command('serve', { isDefault: true })
	.description('Start the development server for Markdown slide decks.')
	.argument('[src]', 'Path to a slide file or slide directory.')
	.option('-p, --port <port>', 'Port for the development server.', '5173')
	.option('-r, --root <dir>', 'Root directory for resolving resources. Defaults to the target directory.')
	.option('-t, --title <name>', 'Title for the index page heading. Defaults to the source folder name.')
	.action((src, options) => {
		if (!src) {
			return program.help()
		}

		run(async () => {
			const ctx = createContext(src, {
				root: options.root,
				data: { title: options.title }
			})
			const server = await createServer(ctx, options)
			setupKeyboardShortcuts(server)
		})
	})
	.showHelpAfterError()

program
	.command('export')
	.description('Build Markdown slide decks into PDF.')
	.argument('<src>', 'Path to a slide file or a directory of slides.')
	.option('-o, --outDir <dir>', 'Output directory.', 'dist_pdf')
	.option('-r, --root <dir>', 'Root directory for resolving resources. Defaults to the target directory.')
	.option('-t, --title <name>', 'Title for the index page heading. Defaults to the source folder name.')
	.action((src, options) =>
		run(async () => {
			const ctx = createContext(src, {
				noEmpty: true,
				root: options.root,
				data: { title: options.title }
			})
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
	.option('-r, --root <dir>', 'Root directory for resolving resources. Defaults to the target directory.')
	.option('-t, --title <name>', 'Title for the index page heading. Defaults to the source folder name.')
	.action((src, options) =>
		run(async () => {
			const ctx = createContext(src, {
				noEmpty: true,
				root: options.root,
				data: { title: options.title }
			})
			await build(ctx, {
				...options,
				includeIndex: options.index,
				outDir: resolveOutDir(ctx.root, options.outDir),
				buildMode: resolveBuildMode(options.single, options.isolated)
			})
		})
	)
	.showHelpAfterError()

program
	.command('install-browser')
	.description('Install the Chromium browser used for PDF export.')
	.action(installBrowser)
	.showHelpAfterError()

program.parse(process.argv)
