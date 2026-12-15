<script lang="ts">
	import type { Snippet } from 'svelte'
	import { twMerge } from 'tailwind-merge'

	interface Props {
		title: string
		triggerClass?: string
		contentClass?: string
		position?: 'top' | 'bottom' | 'bottom left'
		trigger: Snippet
		content: Snippet
	}

	let { title, triggerClass, contentClass: popupClass, trigger, content: popup, position = 'top' }: Props = $props()

	function invertPosition(pos: string) {
		switch (pos) {
			case 'bottom':
				return 'top'
			case 'bottom left':
				return 'top right'
			default:
				return 'bottom'
		}
	}
</script>

<button {title} popovertarget="{title}-panel" class={triggerClass} style:anchor-name="--anchor-{title}">
	{@render trigger()}
</button>

<div
	popover
	id="{title}-panel"
	class={twMerge('panel', popupClass)}
	style:position-anchor="--anchor-{title}"
	style:position-area={position ?? 'bottom'}
	style:transform-origin={invertPosition(position)}
>
	{@render popup()}
</div>

<style lang="postcss">
	.panel {
		position: fixed;
		scale: 100%;
		opacity: 1;
		position-area: top;
		transition-property: display, opacity, scale;
		transition-duration: 400ms;
		transition-timing-function: cubic-bezier(0.68, -0.55, 0.27, 1.55);

		&:not(:popover-open) {
			display: none;
			scale: 0%;
			opacity: 0;
			transition-behavior: allow-discrete;
		}

		@starting-style {
			&:popover-open {
				scale: 0%;
				opacity: 0;
			}
		}
	}
</style>
