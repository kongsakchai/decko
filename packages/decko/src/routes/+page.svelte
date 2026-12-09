<script lang="ts">
	import { SlidePage } from '#lib/pages/index.js'

	import Slide, { data } from '../example/example.svelte.md'
</script>

<svelte:head>
	<title>{data.title}</title>
</svelte:head>

<!-- <Explorer title="decko" files={data} /> -->

<SlidePage slide={Slide} {data} />
