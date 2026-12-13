<script lang="ts">
	import { DownloadIcon } from '#lib/icons/index.js'
	import { darkState, parseDark, themeState } from '#lib/state/index.js'
	import ControlRoot from './control-root.svelte'
	import DarkModeToogle from './dark-mode-toogle.svelte'
	import ThemeSelector from './theme-selector.svelte'

	interface Prop {
		onPrint?: () => void
	}

	let { onPrint }: Prop = $props()
</script>

<ControlRoot class="fixed top-0 left-0 flex gap-4 p-6">
	<div class="menu">
		<DarkModeToogle
			class="menu-btn"
			toggle={() => darkState.setOverride(parseDark(!darkState.isDark))}
			isDark={darkState.isDark}
		/>

		<div class=" border-border border-l"></div>

		<ThemeSelector
			position="bottom"
			class="menu-btn"
			theme={themeState.current}
			themes={themeState.all}
			isDark={darkState.isDark}
			onChange={(v) => themeState.setOverride(v)}
		/>

		<div class=" border-border border-l"></div>

		<button onclick={onPrint} title="fullscreen" class="menu-btn">
			<DownloadIcon />
		</button>
	</div>
</ControlRoot>
