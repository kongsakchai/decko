<script lang="ts">
	import { SlideContext, ViewContext } from '#lib/context/index.js'
	import type { SlideData } from '#lib/types.js'
	import { type Snippet } from 'svelte'

	interface Props {
		data: SlideData
		children?: Snippet
		width?: number
		height?: number
		viewWidth?: number
		viewHeight?: number
	}

	const { data, children, width = 1280, height = 720, viewWidth, viewHeight }: Props = $props()

	// svelte-ignore state_referenced_locally
	SlideContext.create(data)

	// svelte-ignore state_referenced_locally
	const view = ViewContext.create(width, height, { viewHeight, viewWidth })

	$effect(() => {
		view.viewport.setSize(viewWidth ?? width, viewHeight ?? height)
	})
</script>

{@render children?.()}
