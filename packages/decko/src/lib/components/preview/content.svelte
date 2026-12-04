<script lang="ts">
	import type { SlideComponent } from '#lib/types.js'

	interface Props {
		component: SlideComponent
	}

	const { component: SlideContent }: Props = $props()
</script>

<SlideContent page={1} step={999} showAll />
