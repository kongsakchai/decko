<script lang="ts">
	import { SlideContext } from '../context'
	import { InfoIcon } from '../icons'
	import Popover from './popover.svelte'

	const slide = SlideContext.get()
</script>

{#if slide.note()}
	<Popover
		title="note"
		triggerClass="absolute text-card-foreground/50 right-4 top-4 transition-all"
		position="bottom left"
		contentClass="bg-card text-card-foreground border-border rounded-md border p-4 gap-2 top-1 "
	>
		{#snippet trigger()}
			<InfoIcon />
		{/snippet}

		{#snippet content()}
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html slide.note()}
		{/snippet}
	</Popover>
{/if}
