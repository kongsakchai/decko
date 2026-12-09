import { chromium } from 'playwright-core'

export type PrintResult = { ok: true; pdf: Buffer } | { ok: false; reason: 'timeout' | 'failed'; cause: unknown }

export async function createPrinter() {
	const browser = await chromium.launch()

	async function print(url: string): Promise<PrintResult> {
		const context = await browser.newContext()
		try {
			const page = await context.newPage()

			await page.goto(url, { waitUntil: 'load' })
			await page.locator('[data-print-ready="true"]').waitFor({ state: 'attached' })

			const pdf = await page.pdf({
				preferCSSPageSize: true
			})

			return { ok: true, pdf }
		} catch (cause) {
			const reason = cause instanceof Error && cause.name === 'TimeoutError' ? 'timeout' : 'failed'
			return { ok: false, reason, cause }
		} finally {
			await context.close()
		}
	}

	const close = () => browser.close()

	return { print, close, [Symbol.asyncDispose]: close }
}
