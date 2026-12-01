import lz from 'lz-string'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { StepAction } from '../transforms/step.js'
import { stepperClass } from './stepper.js'

function encode(steps: StepAction[]) {
	return lz.compressToBase64(JSON.stringify(steps))
}

describe('stepperClass', () => {
	afterEach(() => {
		vi.restoreAllMocks()
	})

	it('should return an empty string before the active step', () => {
		const encoded = encode([{ class: ['active'], active: 2 }])

		expect(stepperClass(encoded, 1)).toBe('')
	})

	it('should return classes at and after the active step', () => {
		const encoded = encode([{ class: ['active', 'visible'], active: 2 }])

		expect(stepperClass(encoded, 2)).toBe('active visible')
		expect(stepperClass(encoded, 10)).toBe('active visible')
	})

	it('should remove classes at the inactive step', () => {
		const encoded = encode([{ class: ['active'], active: 1, inactive: 3 }])

		expect(stepperClass(encoded, 2)).toBe('active')
		expect(stepperClass(encoded, 3)).toBe('')
	})

	it('should treat inactive: 0 as inactive', () => {
		const encoded = encode([{ class: ['active'], active: 0, inactive: 0 }])

		expect(stepperClass(encoded, 0)).toBe('')
	})

	it('should combine classes from all matching rules', () => {
		const encoded = encode([
			{ class: ['active'], active: 1, inactive: 3 },
			{ class: ['visible'], active: 2 }
		])

		expect(stepperClass(encoded, 2)).toBe('active visible')
	})

	it('should return an empty string when there are no steps', () => {
		expect(stepperClass(encode([]), 1)).toBe('')
	})

	it('should return an empty string when the steps cannot be decoded', () => {
		expect(stepperClass('not-valid-base64', 1)).toBe('')
	})

	it('should return an empty string when decompression yields nothing', () => {
		const decode = vi.spyOn(lz, 'decompressFromBase64').mockReturnValue(undefined)

		expect(stepperClass('anything', 0)).toBe('')

		expect(decode).toHaveBeenCalledWith('anything')
	})

	it('should return an empty string when the decoded value is not an array', () => {
		const encoded = lz.compressToBase64(JSON.stringify({ class: ['oops'], active: 1 }))

		expect(stepperClass(encoded, 1)).toBe('')
	})

	it('should return an empty string when the decoded value is invalid json', () => {
		const encoded = lz.compressToBase64('not-json-at-all')

		expect(stepperClass(encoded, 1)).toBe('')
	})

	it('should cache decoded steps', () => {
		const encoded = encode([{ class: ['cached'], active: 0 }])
		const decode = vi.spyOn(lz, 'decompressFromBase64')

		expect(stepperClass(encoded, 0)).toBe('cached')
		expect(stepperClass(encoded, 0)).toBe('cached')
		expect(decode).toHaveBeenCalledTimes(1)
	})
})
