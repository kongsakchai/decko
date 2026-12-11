import { existsSync, readdirSync, rmSync } from 'node:fs'
import path from 'node:path'

const dist = path.resolve(import.meta.dirname, '../dist')
const TEST_FILE = /\.(test|spec)\.[^/\\]+$/

let removed = 0

/** Remove test/spec artifacts that svelte-package copies from src/lib. */
function clean(dir) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const target = path.join(dir, entry.name)

		if (entry.isDirectory()) {
			clean(target)
			if (readdirSync(target).length === 0) rmSync(target, { recursive: true })
			continue
		}

		if (TEST_FILE.test(entry.name)) {
			rmSync(target)
			removed++
		}
	}
}

if (existsSync(dist)) {
	clean(dist)
}

console.log(`clean-dist: removed ${removed} test file(s) from dist`)
