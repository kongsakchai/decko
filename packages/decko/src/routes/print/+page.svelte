<script lang="ts">
	import { PrintPage } from '#lib/pages/index.js'
	import Slide, { data } from '../../example/example.svelte.md'
</script>

<PrintPage slide={Slide} {data} printAPI="/api/pdf" />
