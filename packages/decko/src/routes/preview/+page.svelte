<script lang="ts">
	import { PrintPage } from '#lib/pages'
	import Slide, { data } from '../../example/example.svelte.md'
</script>

<PrintPage slide={Slide} {data} exportPath="/export?from={encodeURI('/preview')}" />
