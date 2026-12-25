<script lang="ts">
	import { EventContext, SlideContext, ViewContext } from '#lib/context/index.js'
	import type { SlideData } from '#lib/types.js'
	import { type Snippet } from 'svelte'

	interface Props {
		data: SlideData
		children?: Snippet
		width?: number
		height?: number
	}

	const { data, children, width = 1280, height = 720 }: Props = $props()

	// svelte-ignore state_referenced_locally
	SlideContext.create(data)

	// svelte-ignore state_referenced_locally
	ViewContext.create(width, height)

	EventContext.create()
</script>

{@render children?.()}