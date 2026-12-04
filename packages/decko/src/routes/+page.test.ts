import { describe, expect, it } from 'vitest'

import { ssr } from './+page.js'

describe('+page', () => {
	it('should disable server-side rendering', () => {
		expect(ssr).toBe(false)
	})
})
