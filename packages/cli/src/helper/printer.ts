import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { chromium } from 'playwright-core'

const require = createRequire(import.meta.url)
const { version } = require('playwright-core/package.json') as { version: string }

export async function createPrinter() {
	const exe = chromium.executablePath()
	if (!existsSync(exe)) {
		throw new Error(
			[
				'Chromium is not installed for decko.',
				`decko uses playwright-core ${version}, which requires a matching Chromium build.`,
				'Install it with:',
				'',
				'╔═══════════════════════════╗',
				'║   decko install-browser   ║',
				'╚═══════════════════════════╝',
				''
			].join('\n')
		)
	}

	const browser = await chromium.launch()

	async function print(url: string) {
		const context = await browser.newContext()
		const page = await context.newPage()
		await page.goto(url, { waitUntil: 'load' })

		// check application success
		const sucess = await page.evaluate(() => {
			const app = document.getElementById('app')
			if (app?.children.length == 0) return false
			return true
		})
		if (!sucess) {
			throw new Error('slide load failed')
		}
		await page.locator('[data-print-ready="true"]').waitFor({ state: 'attached', timeout: 15000 })

		const pdf = await page.pdf({
			preferCSSPageSize: true
		})
		await page.close()
		await context.close()

		return pdf
	}

	const close = () => browser.close()

	return { print, close, [Symbol.asyncDispose]: close }
}
