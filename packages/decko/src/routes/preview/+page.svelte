<script lang="ts">
	import Container from '@/components/preview/container.svelte'
	import Content from '@/components/preview/content.svelte'
	import Slide from '../../example/example.svelte.md'
</script>

<main class="relative h-full w-full flex-col overflow-scroll">
	<Container>
		<Content component={Slide} />
	</Container>
</main>
