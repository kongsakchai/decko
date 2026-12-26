import { EventEmitter } from 'node:events'
import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'

import type { Context } from '../../src/context'
import { isIgnoredPath, resolveInsideRoot, resolveSource } from '../../src/helper/paths'
import { slideHmrPlugin } from '../../src/vite/hmr'

const root = '/deck'

function createModule(id: string) {
	return { id, url: id, type: 'js' }
}

function createContext(): Context {
	return {
		root,
		invalidateMarkdowns: vi.fn(),
		resolvePath(file: string) {
			const relative = path.relative(root, file)
			const outside =
				!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)

			if (outside || isIgnoredPath(relative)) return undefined

			return {
				absolute: file,
				relative,
				isFile: path.extname(file) !== '',
				isExists: true
			}
		}
	} as unknown as Context
}

function setup(modules: Record<string, ReturnType<typeof createModule>> = {}) {
	const watcher = Object.assign(new EventEmitter(), { add: vi.fn() })
	const graph = {
		getModuleById: vi.fn((id: string) => modules[id]),
		getModulesByFile: vi.fn(() => undefined as Set<ReturnType<typeof createModule>> | undefined),
		invalidateModule: vi.fn(),
		invalidateAll: vi.fn()
	}
	const send = vi.fn()
	const server = {
		watcher,
		hot: { send },
		environments: { client: { moduleGraph: graph } }
	}
	const ctx = createContext()
	const plugin = slideHmrPlugin(ctx)

	;(plugin.configureServer as (server: unknown) => void)(server)

	return { watcher, graph, send, ctx }
}

describe('paths', () => {
	it('should return the absolute and relative path inside the root', () => {
		expect(resolveSource(root, root, '/deck/slides/intro.md')).toEqual({
			absolute: '/deck/slides/intro.md',
			relative: 'slides/intro.md'
		})
	})

	it('should resolve relative paths against the root', () => {
		expect(resolveSource(root, root, 'slides/intro.md')).toEqual({
			absolute: '/deck/slides/intro.md',
			relative: 'slides/intro.md'
		})
	})

	it('should treat absolute paths outside the root as web-root paths', () => {
		expect(resolveSource(root, root, '/image.png')).toEqual({
			absolute: '/deck/image.png',
			relative: 'image.png'
		})
	})

	it('should reject paths that escape the root', () => {
		expect(resolveSource(root, root, '../intro.md')).toBeUndefined()
	})

	it('should reject absolute paths outside the root', () => {
		expect(resolveInsideRoot(root, '/other/intro.md')).toBeUndefined()
	})

	it('should ignore hidden directories inside the root only', () => {
		const hiddenRoot = '/home/user/.config/work'
		expect(resolveSource(hiddenRoot, hiddenRoot, `${hiddenRoot}/slides/intro.md`)).toEqual({
			absolute: `${hiddenRoot}/slides/intro.md`,
			relative: 'slides/intro.md'
		})
	})

	it('should reject hidden and generated directories', () => {
		expect(resolveSource(root, root, '/deck/.cache/intro.md')).toBeUndefined()
		expect(resolveSource(root, root, '/deck/node_modules/intro.md')).toBeUndefined()
		expect(resolveSource(root, root, '/deck/dist/intro.md')).toBeUndefined()
		expect(resolveSource(root, root, '/deck/coverage/intro.md')).toBeUndefined()
		expect(resolveSource(root, root, '/deck/out/intro.md')).toBeUndefined()
		expect(resolveSource(root, root, '/deck/dist_pdf/intro.md')).toBeUndefined()
	})

	it('should detect ignored paths', () => {
		expect(isIgnoredPath('.cache/intro.md')).toBe(true)
		expect(isIgnoredPath('node_modules/intro.md')).toBe(true)
		expect(isIgnoredPath('dist/intro.md')).toBe(true)
		expect(isIgnoredPath('dist_pdf/slide.pdf')).toBe(true)
		expect(isIgnoredPath('slides/intro.md')).toBe(false)
	})
})

describe('slideHmrPlugin', () => {
	it('should watch the user root', () => {
		const { watcher } = setup()

		expect(watcher.add).toHaveBeenCalledWith(root)
	})

	it('should update the markdown module when markdown changes', () => {
		const file = 'slide.md'
		const { watcher, graph, send } = setup({
			[file]: createModule(file)
		})

		watcher.emit('change', `${root}/${file}`)

		expect(graph.invalidateModule).toHaveBeenCalledTimes(1)
		expect(graph.invalidateModule).toHaveBeenCalledWith(createModule(file))
		expect(send).toHaveBeenCalledWith({
			type: 'update',
			updates: [
				{
					type: 'js-update',
					path: file,
					acceptedPath: file,
					timestamp: expect.any(Number),
					explicitImportRequired: false,
					isWithinCircularImport: false
				}
			]
		})
	})

	it('should update the explorer and style when markdown is added', () => {
		const explorer = 'decko:explorer.svelte'
		const style = 'decko:app.css'
		const { watcher, send, ctx } = setup({
			[explorer]: createModule(explorer),
			[style]: createModule(style)
		})

		watcher.emit('add', `${root}/new.md`)

		expect(ctx.invalidateMarkdowns).toHaveBeenCalledTimes(1)
		expect(send).toHaveBeenCalledWith({
			type: 'update',
			updates: [
				{
					type: 'js-update',
					path: explorer,
					acceptedPath: explorer,
					timestamp: expect.any(Number),
					explicitImportRequired: false,
					isWithinCircularImport: false
				},
				{
					type: 'js-update',
					path: style,
					acceptedPath: style,
					timestamp: expect.any(Number),
					explicitImportRequired: false,
					isWithinCircularImport: false
				}
			]
		})
	})

	it('should reload the page when a markdown file is removed', () => {
		const { watcher, graph, send, ctx } = setup()

		watcher.emit('unlink', `${root}/slide.md`)

		expect(ctx.invalidateMarkdowns).toHaveBeenCalledTimes(1)
		expect(graph.invalidateAll).toHaveBeenCalledTimes(1)
		expect(send).toHaveBeenCalledWith({ type: 'full-reload' })
	})

	it('should not invalidate the markdown list when markdown content changes', () => {
		const { watcher, ctx } = setup()

		watcher.emit('change', `${root}/slide.md`)

		expect(ctx.invalidateMarkdowns).not.toHaveBeenCalled()
	})

	it('should reload when a non-module source file changes', () => {
		const { watcher, graph, send } = setup()

		watcher.emit('change', `${root}/theme.css`)

		expect(graph.invalidateAll).toHaveBeenCalledTimes(1)
		expect(send).toHaveBeenCalledWith({ type: 'full-reload' })
	})

	it('should ignore file types that cannot affect the deck', () => {
		const { watcher, graph, send, ctx } = setup()

		watcher.emit('change', `${root}/image.png`)
		watcher.emit('add', `${root}/video.mp4`)
		watcher.emit('unlink', `${root}/notes.txt`)

		expect(ctx.invalidateMarkdowns).not.toHaveBeenCalled()
		expect(graph.invalidateAll).not.toHaveBeenCalled()
		expect(send).not.toHaveBeenCalled()
	})

	it('should normalize windows separators in module ids', () => {
		const file = 'sub/slide.md'
		const { watcher, graph, ctx } = setup({
			[file]: createModule(file)
		})

		ctx.resolvePath = () => ({
			absolute: `${root}/sub/slide.md`,
			relative: 'sub\\slide.md',
			isFile: true,
			isExists: true
		})

		watcher.emit('change', `${root}/sub/slide.md`)

		expect(graph.invalidateModule).toHaveBeenCalledWith(createModule(file))
	})

	it('should leave imported file updates to Vite', () => {
		const { watcher, graph, send } = setup()

		graph.getModulesByFile.mockReturnValue(new Set([createModule('/deck/app.svelte')]))

		watcher.emit('change', `${root}/app.svelte`)

		expect(send).not.toHaveBeenCalled()
		expect(graph.invalidateAll).not.toHaveBeenCalled()
	})

	it('should ignore files in generated folders', () => {
		const { watcher, graph, send } = setup()

		watcher.emit('change', `${root}/dist_pdf/slide.pdf`)

		expect(graph.invalidateAll).not.toHaveBeenCalled()
		expect(send).not.toHaveBeenCalled()
	})

	it('should ignore files outside the root', () => {
		const { watcher, send } = setup()

		watcher.emit('change', '/other/slide.md')

		expect(send).not.toHaveBeenCalled()
	})

	it('should ignore files outside the root when removed', () => {
		const { watcher, graph, send } = setup()

		watcher.emit('unlink', '/other/slide.md')

		expect(graph.invalidateAll).not.toHaveBeenCalled()
		expect(send).not.toHaveBeenCalled()
	})
})
