import { describe, expect, it } from 'vitest'

import { alerts } from './alerts.js'

describe('alerts', () => {
	it('should provide custom alert definitions', () => {
		expect(Object.keys(alerts)).toEqual(['info', 'example', 'question', 'bug', 'danger', 'qoute'])

		expect(alerts.info.title).toBe('Info')
		expect(alerts.example.title).toBe('Example')
		expect(alerts.question.title).toBe('Question')
		expect(alerts.bug.title).toBe('Bug')
		expect(alerts.danger.title).toBe('Danger')
		expect(alerts.qoute.title).toBe('Qoute')

		for (const alert of Object.values(alerts)) {
			expect(alert.icon).toContain('<svg')
		}
	})
})
