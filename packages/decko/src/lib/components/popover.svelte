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

<button {title} popovertarget="{title}-panel" class="anchor {triggerClass}" style:--anchor="--anchor-{title}">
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
	.anchor::before {
		position: absolute;
		content: '';
		top: 50%;
		left: 50%;
		anchor-name: var(--anchor);
	}

	.panel {
		position: fixed;
		scale: 1;
		opacity: 1;
		position-area: top;
		transition-property: display, opacity, scale, overlay;
		transition-behavior: allow-discrete;
		transition-duration: 300ms;
		transition-timing-function: cubic-bezier(0.2, 1.1, 0.3, 1.15);

		&:not(:popover-open) {
			display: none;
			scale: 0.8;
			opacity: 0;
			transition-duration: 150ms;
			transition-timing-function: ease-in;
		}

		@starting-style {
			&:popover-open {
				scale: 0.8;
				opacity: 0;
			}
		}
	}
</style>
