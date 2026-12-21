<script lang="ts">
	import { BurgerIcon, ResetIcon } from '#lib/icons/index.js'
	import { darkState } from '#lib/state/dark.svelte.ts'
	import { scaleState } from '#lib/state/scale.svelte.ts'
	import { themeState } from '#lib/state/theme.svelte.ts'
	import DarkModeToogle from './dark-mode-toogle.svelte'
	import Popover from './popover.svelte'
	import ThemeSelector from './theme-selector.svelte'
</script>

<div class="menu">
	<DarkModeToogle class="menu-btn" bind:isDark={darkState.isDark} />

	<div class=" border-border border-l"></div>

	<ThemeSelector class="menu-btn" bind:theme={themeState.current} themes={themeState.all} isDark={darkState.isDark} />

	<div class=" border-border border-l"></div>

	<Popover
		title="settings"
		triggerClass="menu-btn"
		contentClass="bottom-8 bg-card text-card-foreground border-border rounded-md border"
	>
		{#snippet trigger()}
			<BurgerIcon />
		{/snippet}

		{#snippet content()}
			<div class="grid grid-cols-[75px_10rem_40px_34px] items-center gap-2 p-2 px-4">
				<span class=" text-sm">Font Size</span>
				<input type="range" min="0.5" max="3" step="0.1" bind:value={scaleState.font} />
				<span class=" text-sm">{scaleState.font}</span>
				<button title="reset-font" class="menu-btn" onclick={() => (scaleState.font = 1)}>
					<ResetIcon />
				</button>

				<span class="text-sm">Slide Size</span>
				<input type="range" min="0.5" max="1" step="0.01" bind:value={scaleState.slide} />
				<span class=" text-sm">{Math.round(scaleState.slide * 100)}%</span>

				<button title="reset-scale" class="menu-btn" onclick={() => (scaleState.slide = 1)}>
					<span>
						<ResetIcon />
					</span>
				</button>
			</div>
		{/snippet}
	</Popover>
</div>
