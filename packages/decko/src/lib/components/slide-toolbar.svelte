<script lang="ts">
	import Appearance from './appearance.svelte'
	import Navigation from './navigation.svelte'
	import ViewControl from './view-control.svelte'
</script>

<div class="ui fixed bottom-0 left-0 flex gap-4 p-6 opacity-0 hover:opacity-100 has-[:popover-open]:opacity-100">
	<Navigation />
	<ViewControl />
	<Appearance />
</div>
