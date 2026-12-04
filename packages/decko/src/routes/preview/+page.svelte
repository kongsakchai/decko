<script lang="ts">
	import Print from '@/pages/print.svelte'
	import Slide, { data } from '../../example/example.svelte.md'
</script>

<Print slide={Slide} {data} pdfPath="/export?from={encodeURI('/preview')}" />
