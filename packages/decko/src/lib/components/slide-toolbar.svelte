<script lang="ts">
	import { SlideContext } from '../context/index.js'
	import ControlRoot from './control-root.svelte'
	import SlideAppearance from './slide-appearance.svelte'
	import SlideView from './slide-control.svelte'
	import SlideNavigation from './slide-navigation.svelte'

	const slide = SlideContext.get()
</script>

<ControlRoot
	glass={slide.slide.ui === 'glass'}
	class="absolute bottom-0 left-0 flex gap-4 p-6 opacity-0 hover:opacity-100 has-[:popover-open]:opacity-100"
>
	<SlideNavigation />
	<SlideView />
	<SlideAppearance />
</ControlRoot>
