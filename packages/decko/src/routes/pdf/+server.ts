import { createPrinter } from '#lib/server/printer.js'

import { type RequestHandler, error } from '@sveltejs/kit'

import path from 'node:path'

export const GET: RequestHandler = async ({ url }) => {
	const printer = await createPrinter()

	const res = await printer.print(path.join(url.origin, 'print'))
	await printer.close()

	console.log('success')

	if (!res.ok) {
		console.error({ reason: res.reason, cause: res.cause })
		error(500, res.reason)
	}

	return new Response(new Uint8Array(res.pdf), {
		headers: {
			'Content-Type': 'application/pdf',
			'Content-Length': String(res.pdf.byteLength),
			'Content-Disposition': `inline; filename="print.pdf"`
		}
	})
}
