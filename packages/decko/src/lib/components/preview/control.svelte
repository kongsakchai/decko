<script lang="ts">
	import { darkModeState, themeState } from '#lib/state/index.js'

	import ControlRoot from '../control-root.svelte'
	import DarkModeToogle from '../dark-mode-toogle.svelte'
	import ThemeSelector from '../theme-selector.svelte'

	import { DownloadIcon } from '#lib/icons/index.js'

	interface Props {
		exportPath?: string
	}

	let { exportPath }: Props = $props()
</script>

<ControlRoot class="absolute top-0 left-0 flex gap-4 p-6 ">
	<div class="menu">
		<DarkModeToogle class="menu-btn" toggle={() => darkModeState.toggle()} isDark={darkModeState.isDark} />

		<div class=" border-border border-l"></div>

		<ThemeSelector
			class="menu-btn"
			position="bottom"
			bind:theme={themeState.current}
			themes={themeState.all}
			isDark={darkModeState.isDark}
		/>

		{#if exportPath}
			<div class=" border-border border-l"></div>

			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a class="menu-btn text-card-foreground" href={exportPath} target="_blank">
				<DownloadIcon />
			</a>
		{/if}
	</div>
</ControlRoot>
