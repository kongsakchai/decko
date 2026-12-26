import { EventEmitter } from 'node:events'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { createAPI, printHandler } from '../../src/vite/api.js'

const mocks = vi.hoisted(() => ({
	createPrinter: vi.fn()
}))

vi.mock('../../src/helper/printer.js', () => ({
	createPrinter: mocks.createPrinter
}))

function createReq(method: string, url: string) {
	const req = new EventEmitter() as EventEmitter & { method: string; url: string }
	req.method = method
	req.url = url
	return req
}

function createResp() {
	const headers: Record<string, string> = {}
	return {
		statusCode: 200,
		headers,
		setHeader: vi.fn((key: string, value: string) => {
			headers[key] = value
		}),
		end: vi.fn()
	}
}

async function emitBody(req: EventEmitter, body: string) {
	await new Promise((resolve) => setTimeout(resolve, 0))
	req.emit('data', body)
	req.emit('end')
}

function createPrintContext(req: EventEmitter, resp: ReturnType<typeof createResp>, path = '/api/print') {
	return {
		method: 'POST',
		url: new URL(path, 'http://localhost:5173'),
		req: req as unknown as IncomingMessage,
		resp: resp as unknown as ServerResponse<IncomingMessage>,
		next: vi.fn()
	}
}

afterEach(() => {
	vi.restoreAllMocks()
	mocks.createPrinter.mockReset()
})

describe('createAPI', () => {
	it('should register and dispatch handlers', async () => {
		const api = createAPI()
		const handler = vi.fn(async () => {})
		const req = createReq('POST', '/api/test?value=1')
		const resp = createResp()
		const next = vi.fn()
		api.regis('POST', '/api/test', handler)

		await api.handle('http://localhost:5173', req as any, resp as any, next)

		expect(handler).toHaveBeenCalledOnce()
		expect(handler).toHaveBeenCalledWith(
			expect.objectContaining({
				method: 'POST',
				url: expect.any(URL),
				req,
				resp,
				next
			})
		)
		expect(next).not.toHaveBeenCalled()
		expect(handler.mock.calls[0][0].url.pathname).toBe('/api/test')
	})

	it('should call next when no handler matches', async () => {
		const api = createAPI()
		const next = vi.fn()
		const req = createReq('GET', '/missing')

		await api.handle('http://localhost:5173', req as any, createResp() as any, next)

		expect(next).toHaveBeenCalledOnce()
	})

	it('should default the url to slash', async () => {
		const api = createAPI()
		const handler = vi.fn(async () => {})
		const req = { method: 'GET', url: undefined } as any
		const next = vi.fn()
		api.regis('GET', '/', handler)

		await api.handle('http://localhost:5173', req, createResp() as any, next)

		expect(handler).toHaveBeenCalledWith(expect.objectContaining({ method: 'GET' }))
	})

	it('should call next when the request has no url', async () => {
		const api = createAPI()
		const next = vi.fn()

		await api.handle('http://localhost:5173', { method: 'GET' } as any, createResp() as any, next)

		expect(next).toHaveBeenCalledOnce()
	})
})

describe('printHandler', () => {
	it('should print a slide and return a pdf', async () => {
		const print = vi.fn(async () => Buffer.from('%PDF'))
		const close = vi.fn(async () => {})
		mocks.createPrinter.mockResolvedValue({ print, close })

		const req = createReq('POST', '/api/print')
		const resp = createResp()
		const promise = printHandler(createPrintContext(req, resp))
		await emitBody(req, JSON.stringify({ slide: '/deck/01', dark: true, theme: 'claude' }))
		await promise

		expect(print).toHaveBeenCalledWith('http://localhost:5173/deck/01?theme=claude&dark=true')
		expect(resp.statusCode).toBe(200)
		expect(resp.headers['Content-Type']).toBe('application/pdf')
		expect(resp.end).toHaveBeenCalledWith(Buffer.from('%PDF'))
		expect(close).toHaveBeenCalledOnce()
	})

	it('should return 400 when slide is missing', async () => {
		const close = vi.fn(async () => {})
		mocks.createPrinter.mockResolvedValue({ print: vi.fn(), close })

		const req = createReq('POST', '/api/print')
		const resp = createResp()
		const promise = printHandler(createPrintContext(req, resp))
		await emitBody(req, JSON.stringify({ dark: false, theme: 'default' }))
		await promise

		expect(resp.statusCode).toBe(400)
		expect(resp.end).toHaveBeenCalledWith('slide not found')
		expect(close).toHaveBeenCalledOnce()
	})

	it('should return 500 when json is invalid', async () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {})
		const close = vi.fn(async () => {})
		mocks.createPrinter.mockResolvedValue({ print: vi.fn(), close })

		const req = createReq('POST', '/api/print')
		const resp = createResp()
		const promise = printHandler(createPrintContext(req, resp))
		await emitBody(req, '{invalid')
		await promise

		expect(error).toHaveBeenCalled()
		expect(resp.statusCode).toBe(500)
		expect(resp.end).toHaveBeenCalledWith('Internal Server Error')
		expect(close).toHaveBeenCalledOnce()
	})

	it('should return 500 when the printer cannot be created', async () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {})
		mocks.createPrinter.mockRejectedValue(new Error('no browser'))

		const req = createReq('POST', '/api/print')
		const resp = createResp()
		await printHandler(createPrintContext(req, resp))

		expect(error).toHaveBeenCalled()
		expect(resp.statusCode).toBe(500)
		expect(resp.end).toHaveBeenCalledWith('Internal Server Error')
	})
})
