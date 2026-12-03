<script lang="ts">
	import { Preview } from '@/components/index.js'
	import { setupTheme } from '@/state/index.js'
	import type { SlideComponent, SlideData } from '@/types.js'
	import { untrack } from 'svelte'

	interface Props {
		data: SlideData
		slide: SlideComponent
	}

	const { data, slide: SlideContent }: Props = $props()

	setupTheme(untrack(() => data))
</script>

<main class="relative h-full w-full">
	<Preview.Container>
		<Preview.Content component={SlideContent} />
	</Preview.Container>
	<Preview.Control />
</main>
