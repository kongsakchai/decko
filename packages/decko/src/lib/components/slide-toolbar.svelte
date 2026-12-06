<script lang="ts">
	import ControlRoot from './control-root.svelte'
	import SlideAppearance from './slide-appearance.svelte'
	import SlideView from './slide-control.svelte'
	import SlideNavigation from './slide-navigation.svelte'
</script>

<ControlRoot
	class="absolute bottom-0 left-0 flex gap-4 p-6 opacity-0 hover:opacity-100 has-[:popover-open]:opacity-100"
>
	<SlideNavigation />
	<SlideView />
	<SlideAppearance />
</ControlRoot>
