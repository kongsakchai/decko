<script lang="ts">
	import type { SlideComponent } from '@/types.js'

	interface Props {
		scale?: number
		component: SlideComponent
	}

	const { component: SlideContent, scale = 0.5 }: Props = $props()
</script>

<SlideContent page={1} step={999} slideScale={scale} showAll />
