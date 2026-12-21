<script lang="ts">
	import { darkState } from '../state'

	import { DarkModeToggle, FileExplorer } from '#lib/components/index.js'

	interface Props {
		title: string
		files: string[]
	}

	let { title, files }: Props = $props()
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<main
	data-theme="default"
	class:dark={darkState.isDark}
	class="ui bg-background box-border h-dvh w-full overflow-y-scroll px-6 pt-1 transition-[background]"
>
	<section class="flex items-center justify-between">
		<h1>{title}</h1>

		<div class="menu">
			<DarkModeToggle bind:isDark={darkState.isDark} class="menu-btn" />
		</div>
	</section>

	<FileExplorer {files} />
</main>
