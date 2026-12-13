import { bold, red } from '@/helper/console.js'
import { createPrinter } from '@/helper/printer.js'

import { PrintAPIRequest } from '@deckomd/decko'

import { IncomingMessage, ServerResponse } from 'node:http'

interface Context {
	method: string
	url: URL
	req: IncomingMessage
	resp: ServerResponse<IncomingMessage>
	next: () => void
}

export type Handler = (ctx: Context) => Promise<void>

export function createAPI() {
	const handler = new Map<string, Handler>()

	const regis = (method: 'GET' | 'POST' | 'DELETE', path: string, h: Handler) => {
		handler.set(`${method}_${path}`, h)
	}

	const handle = async (
		base: string,
		req: IncomingMessage,
		resp: ServerResponse<IncomingMessage>,
		next: () => void
	) => {
		const url = new URL(req.url ?? '/', base)
		const h = handler.get(`${req.method}_${url.pathname}`)
		if (h) {
			return h({
				method: req.method || 'GET',
				url,
				req,
				resp,
				next
			})
		}

		return next()
	}

	return { regis, handle }
}

function readJson<T>(req: IncomingMessage): Promise<T> {
	return new Promise((resolve, reject) => {
		let raw = ''
		req.on('data', (c) => (raw += c))
		req.on('end', () => {
			try {
				resolve(JSON.parse(raw))
			} catch (e) {
				reject(e)
			}
		})
		req.on('error', reject)
	})
}

type Printer = Awaited<ReturnType<typeof createPrinter>>

export async function printHandler({ req, resp, url }: Context) {
	let printer: Printer | undefined
	try {
		printer = await createPrinter()
		const { slide, dark, theme } = await readJson<PrintAPIRequest>(req)

		if (!slide) {
			resp.statusCode = 400
			resp.end('slide not found')
			return
		}

		const pdf = await printer.print(new URL(`${slide}?theme=${theme}&dark=${dark}`, url.origin).href)

		resp.setHeader('Content-Type', 'application/pdf')
		resp.end(pdf)
	} catch (e) {
		console.error(bold(red('[ERR]')), e)
		resp.statusCode = 500
		resp.end('Internal Server Error')
	} finally {
		await printer?.close()
	}
}
