<script lang="ts">
	import { ExplorerPage } from '#lib/pages/index.js'

	const exampleFiles = [
		'slide-1.md',
		'slide-2.md',
		//
		'directory-3/slide-1.md',
		'directory-3/slide-2.md',
		'directory-3/slide-3.md',
		'directory-3/slide-4.md',
		'directory-3/slide-5.md',
		'directory-3/slide-6.md',
		'directory-3/slide-7.md',
		//
		'directory-1/slide-1.md',
		'directory-1/slide-2.md',
		'directory-1/slide-3.md',
		//
		'directory-2/slide-1.md',
		'directory-2/slide-2.md',
		'directory-2/slide-3.md',
		'directory-2/slide-4.md',
		'directory-2/slide-5.md',
		//
		'directory-3/sub-1/slide-1.md',
		'directory-3/sub-1/slide-2.md',
		'directory-3/sub-1/slide-3.md',
		'directory-3/sub-1/slide-4.md',
		'directory-3/sub-1/slide-5.md',
		'directory-3/sub-1/slide-6.md',
		'directory-3/sub-1/slide-7.md'
	]
</script>

<ExplorerPage title="decko" files={exampleFiles} />
