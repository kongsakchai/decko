import type { Attribute, Extension } from '@deckomd/parser'

import lz from 'lz-string'

import { asNumber, asString } from '../utils.js'

const STEP_ATTR_PATTERN = /^step-(\d+)(?:-(\d+))?$/

export interface StepAction {
	class: string[]
	active: number
	inactive?: number
}

function extractSteps(data: Attribute): { steps: StepAction[]; maxStep: number } {
	const steps: StepAction[] = []

	let maxStep = asNumber(data.step) ?? 0

	for (const key in data) {
		const match = STEP_ATTR_PATTERN.exec(key)
		if (!match) continue

		const classes = asString(data[key])?.split(/\s+/).filter(Boolean)
		if (!classes || classes.length === 0) continue

		const active = Number.parseInt(match[1], 10)
		const inactive = match[2] ? Number.parseInt(match[2], 10) : undefined
		steps.push({
			class: classes,
			active,
			inactive
		})

		maxStep = Math.max(maxStep, active, inactive ?? 0)
	}

	return { steps, maxStep }
}

export const stepExtension: Extension = (ctx) => {
	// set default for overwrite global
	ctx.currentSlide.directive ??= { step: 0 }
	ctx.currentSlide.directive.step ??= 0

	const stepData = extractSteps(ctx.attrs)

	if (stepData.steps.length === 0) return

	ctx.currentSlide.directive.step = Math.max(asNumber(ctx.currentSlide.directive?.step, 0), stepData.maxStep)

	const stepEntries = JSON.stringify(stepData.steps)
	const stepper = `{stepperClass('${lz.compressToBase64(stepEntries)}',step)}`
	ctx.attrs.class = [ctx.attrs.class, stepper].filter(Boolean).join(' ')
}
