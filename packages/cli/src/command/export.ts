import { Context } from '@/context.js'
import { ERR_HEAD, bold, dim, green, red } from '@/helper/console.js'
import { createPrinter } from '@/helper/printer.js'
import { ExportOptions } from '@/types.js'

import { existsSync } from 'node:fs'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { createServer } from './serv.js'

const LOG_HEAD = bold(green('[PDF]'))

export async function exportSlides(ctx: Context, options: ExportOptions) {
	const { server, url } = await createServer(ctx, { quiet: true })
	const markdowns = ctx.single ? [ctx.single] : ctx.markdowns()

	console.log(LOG_HEAD, `Exporting...`)
	const start = performance.now()

	try {
		if (existsSync(options.outDir)) await rm(options.outDir, { recursive: true })
		const failed = await prints(url, markdowns, options.outDir)

		if (failed.length > 0) {
			console.error(
				ERR_HEAD,
				red(`${failed.length}/${markdowns.length} deck(s) failed`),
				...failed.map((m) => '\n' + dim(m))
			)
			process.exitCode = 1
		}

		const seconds = ((performance.now() - start) / 1000).toFixed(2)
		console.log(LOG_HEAD, `Done in ${seconds}s`)
	} catch (e) {
		console.error(ERR_HEAD, e)
		process.exitCode = 1
	} finally {
		await server.close()
	}
}

async function prints(baseUrl: string, targets: string[], output: string) {
	const printer = await createPrinter()
	const failed: string[] = []

	for (const md of targets) {
		try {
			const file = path.join(output, `${md}.pdf`)
			const pdf = await printer.print(new URL(`${encodeURI(md)}/print`, baseUrl).href)

			console.log(LOG_HEAD, `export ${md} to ${dim(file)}`)
			await mkdir(path.dirname(file), { recursive: true })
			await writeFile(file, pdf)
		} catch (e) {
			console.error(ERR_HEAD, e)
			failed.push(md)
		}
	}

	await printer.close()
	return failed
}
