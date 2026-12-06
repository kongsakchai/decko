import { chromium } from 'playwright'

export async function createPrinter() {
	const browser = await chromium.launch()

	async function print(url: string) {
		try {
			const page = await browser.newPage()

			await page.goto(url, { waitUntil: 'load' })
			await page.locator('#print-page[data-print-ready="true"]').waitFor({ state: 'attached' })

			const pdf = await page.pdf({
				preferCSSPageSize: true
			})

			return { pdf }
		} catch (e) {
			console.error(e)
			return { err: `export fail` }
		}
	}

	return {
		print,
		async close() {
			await browser.close()
		}
	}
}
