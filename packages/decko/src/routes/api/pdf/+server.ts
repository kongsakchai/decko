import type { PrintAPIRequest } from '#lib/types.js'

import { type RequestHandler, error } from '@sveltejs/kit'

import { type Browser, chromium } from 'playwright'

export const POST: RequestHandler = async ({ url, request }) => {
	const { slide, dark, theme } = (await request.json()) as PrintAPIRequest
	if (!slide) error(400, 'slide not found')

	const slideURL = new URL(`/print?theme=${theme}&dark=${dark}`, url.origin)

	let browser: Browser | undefined = undefined
	try {
		browser = await chromium.launch()
		const page = await browser.newPage()
		await page.goto(slideURL.href)
		await page.locator('[data-print-ready="true"]').waitFor({ state: 'attached' })

		const pdf = await page.pdf({
			preferCSSPageSize: true
		})
		await page.close()

		return new Response(new Uint8Array(pdf), {
			headers: {
				'Content-Type': 'application/pdf',
				'Content-Length': String(pdf.byteLength),
				'Content-Disposition': `inline; filename="print.pdf"`
			}
		})
	} catch (e) {
		console.error(e)
		error(500, 'internal server error')
	} finally {
		await browser?.close()
	}
}
