<script lang="ts">
	import { onMount, type Snippet } from 'svelte'

	interface Props {
		children?: Snippet
	}

	let { children }: Props = $props()

	let viewportWidth = $state(0)

	onMount(() => {
		const slides = document.querySelectorAll<HTMLElement>('section.slide')
		const rules: string[] = []

		slides.forEach((s, i) => {
			const name = `page-${i + 1}`
			s.style.page = name
			rules.push(`@page ${name} { size: ${s.clientWidth}px ${s.clientHeight}px; margin: 0; }`)
		})

		const style = document.createElement('style')
		style.textContent = rules.join('\n')
		document.head.append(style)

		return () => style.remove() // cleanup
	})
</script>

<div
	id="preview-backdrop"
	bind:clientWidth={viewportWidth}
	class="relative h-full w-full overflow-scroll bg-[#242424] transition-all dark:bg-black"
>
	<div
		id="preview-container"
		style:zoom={(viewportWidth / 1280) * 0.7}
		class="relative mx-auto flex w-7xl flex-col gap-1"
	>
		{@render children?.()}
	</div>
</div>

<style lang="postcss">
	#preview-container :global(section.slide) {
		flex-shrink: 0;
		& :global(.slide-layout) {
			min-height: 720px;
		}
	}

	@media print {
		:global(body *) {
			visibility: hidden;
		}
		:global(html),
		:global(body) {
			margin: 0;
			padding: 0;
		}
		#preview-backdrop {
			/* handle when slide overflow are invisible */
			overflow: visible !important;
		}
		#preview-container {
			zoom: 1 !important;
		}
		#preview-container :global(section.slide *) {
			visibility: visible;
		}
		#preview-container :global(section.slide) {
			visibility: visible;

			break-after: page;
			page-break-after: page;

			-webkit-print-color-adjust: exact;
			print-color-adjust: exact;

			&:last-child {
				break-after: auto;
				page-break-after: auto;
			}
		}
	}
</style>
