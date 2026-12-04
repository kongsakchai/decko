import { chromium } from 'playwright'

export async function exportPDF(source: string) {
	const browser = await chromium.launch()
	try {
		const page = await browser.newPage()

		await page.goto(source, { waitUntil: 'load' })
		await page.locator('#print-page[data-print-ready="true"]').waitFor({ state: 'attached' })

		const pdf = await page.pdf({
			preferCSSPageSize: true
		})
		return { pdf }
	} catch (e) {
		console.error(e)
		return { err: `export fail` }
	} finally {
		await browser.close()
		console.log('browser closed')
	}
}
