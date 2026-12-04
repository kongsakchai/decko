import { exportPDF } from '#lib/server/export-pdf'

import { type RequestHandler, error } from '@sveltejs/kit'

import path from 'node:path'

export const GET: RequestHandler = async ({ url }) => {
	const from = url.searchParams.get('from')
	if (!from) {
		error(404, 'slide not found')
	}

	const { pdf, err } = await exportPDF(path.join(url.origin, from))
	if (!pdf) {
		return new Response(String(err ?? 'error'), { status: 500 })
	}

	return new Response(new Uint8Array(pdf), {
		headers: {
			'Content-Type': 'application/pdf',
			'Content-Length': String(pdf.byteLength),
			'Content-Disposition': `inline; filename="${from}.pdf"`
		}
	})
}
