import { chromium } from 'playwright'

export async function exportPDF(source: string) {
	const browser = await chromium.launch()
	const page = await browser.newPage()

	await page.goto(source, { waitUntil: 'load' })

	await page.evaluate(async () => {
		await document.fonts.ready
		await Promise.all(
			Array.from(document.images).map((img) =>
				img.complete ? img.decode().catch(() => {}) : new Promise((r) => (img.onload = img.onerror = r))
			)
		)
		// รอ transition ของ Svelte (fade 100ms) ให้จบ
		await new Promise((r) => setTimeout(r, 200))
	})

	await page.pdf({
		path: 'output.pdf',
		printBackground: true
	})

	await browser.close()
}
