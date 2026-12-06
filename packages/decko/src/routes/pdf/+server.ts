import { createPrinter } from '#lib/server/printer.ts'

import { type RequestHandler } from '@sveltejs/kit'

import path from 'node:path'

export const GET: RequestHandler = async ({ url }) => {
	const printer = await createPrinter()

	const { pdf, err } = await printer.print(path.join(url.origin, 'print'))
	await printer.close()

	console.log('success')

	if (!pdf) {
		return new Response(String(err ?? 'error'), { status: 500 })
	}

	return new Response(new Uint8Array(pdf), {
		headers: {
			'Content-Type': 'application/pdf',
			'Content-Length': String(pdf.byteLength),
			'Content-Disposition': `inline; filename="print.pdf"`
		}
	})
}
