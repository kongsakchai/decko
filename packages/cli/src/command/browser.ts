import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

export function installBrowser() {
	const require = createRequire(import.meta.url)
	const cli = join(dirname(require.resolve('playwright-core/package.json')), 'cli.js')

	const result = spawnSync(process.execPath, [cli, 'install', 'chromium'], { stdio: 'inherit' })
	if (result.error) throw result.error
	if (result.status) process.exitCode = result.status
}
