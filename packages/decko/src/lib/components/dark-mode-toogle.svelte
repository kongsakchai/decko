<script lang="ts">
	import { fly } from 'svelte/transition'

	import { MoonIcon, SunIcon } from '#lib/icons/index.js'
	import { twMerge } from 'tailwind-merge'

	interface Props {
		isDark: boolean
		class?: string
		onChange?: (dark: boolean) => void
	}

	let { class: className, isDark = $bindable(false), onChange }: Props = $props()
</script>

<button
	onclick={() => {
		isDark = !isDark
		onChange?.(isDark)
	}}
	title="switch-theme"
	class={twMerge('relative h-8.5 w-8.5 appearance-none overflow-hidden rounded-md', className)}
>
	{#if isDark}
		<span class="absolute top-0 left-0 h-full w-full content-center" transition:fly={{ duration: 300, y: 300 }}>
			<MoonIcon />
		</span>
	{:else}
		<span class="absolute top-0 left-0 h-full w-full content-center" transition:fly={{ duration: 300, y: -300 }}>
			<SunIcon />
		</span>
	{/if}
</button>
