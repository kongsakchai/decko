// packages/parse/vitest.config.js
import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		name: '@deckomd/parser',
		environment: 'node',
		coverage: {
			provider: 'v8',
			include: ['src/**/*.ts'],
			exclude: ['src/global.d.ts', 'src/index.ts'],
			thresholds: {
				perFile: true,
				lines: 100,
				functions: 100,
				branches: 100,
				statements: 100
			},
			reporter: ['text', 'text-summary', 'html']
		}
	}
})
