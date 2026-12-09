import type { StepAction } from '#lib/transforms/step.js'
import { uniqueArray } from '#lib/utils.js'

import lz from 'lz-string'

const cache = new Map<string, StepAction[]>()

function decodeSteps(encoded: string): StepAction[] {
	const cached = cache.get(encoded)
	if (cached) return cached

	const json = lz.decompressFromBase64(encoded)
	if (!json) return []

	try {
		const steps: StepAction[] = JSON.parse(json)
		if (!Array.isArray(steps)) return []

		cache.set(encoded, steps)
		return steps
	} catch {
		return []
	}
}

export function stepClass(encodedSteps: string, curStep: number) {
	const steps = decodeSteps(encodedSteps)

	const result = steps.flatMap((s) => {
		if (s.inactive != null && curStep >= s.inactive) return []
		if (curStep < s.active) return []
		return s.class
	})

	return uniqueArray(result).join(' ')
}
