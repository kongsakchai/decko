import type { Attribute, Extension } from '@deckomd/parser'

import lz from 'lz-string'

import { asNumber, asString, uniqueArray } from '../utils.js'

const STEP_ATTR_PATTERN = /^step-(\d+)(?:-(\d+))?$/

export interface StepAction {
	class: string[]
	active: number
	inactive?: number
}

function extractSteps(data: Attribute): { steps: StepAction[]; maxStep: number } {
	const steps: StepAction[] = []

	let maxStep = asNumber(data.step) ?? 0

	const hiddenStep: number[] = []

	for (const key in data) {
		const match = STEP_ATTR_PATTERN.exec(key)
		if (!match) continue

		const active = Number.parseInt(match[1], 10)
		const inactive = match[2] ? Number.parseInt(match[2], 10) : undefined

		const classes = asString(data[key])?.split(/\s+/).filter(Boolean)
		if (!classes || classes.length === 0) {
			hiddenStep.push(active)
			if (inactive) hiddenStep.push(inactive)
			continue
		}

		steps.push({
			class: classes,
			active,
			inactive
		})

		maxStep = Math.max(maxStep, active, inactive ?? 0)
	}

	if (steps.length === 0 && hiddenStep.length > 0) {
		const list = uniqueArray(hiddenStep).sort()
		for (let i = 0; i < list.length; i++) {
			steps.push({
				class: ['hidden'],
				active: list[i],
				inactive: i + 1 < list.length ? list[i + 1] : undefined
			})
		}
	}

	return { steps, maxStep }
}

export const stepExtension: Extension = (ctx) => {
	// set default for overwrite global
	ctx.currentSlide.directive ??= { step: 0 }
	ctx.currentSlide.directive.step ??= 0

	const stepData = extractSteps(ctx.nodeAttrs)

	if (stepData.steps.length === 0) return

	ctx.currentSlide.directive.step = Math.max(asNumber(ctx.currentSlide.directive?.step, 0), stepData.maxStep)

	const stepEntries = JSON.stringify(stepData.steps)
	const stepper = `{stepperClass('${lz.compressToBase64(stepEntries)}',step)}`
	ctx.nodeAttrs.class = [ctx.nodeAttrs.class, stepper].filter(Boolean).join(' ')
}
