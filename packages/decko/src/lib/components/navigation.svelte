<script lang="ts">
	import { ArrowLeftIcon, ArrowRightIcon } from '#lib/icons/index.js'

	interface Props {
		page: number
		totalPage: number
		previous(): void
		next(): void
	}

	let { previous, next, page, totalPage }: Props = $props()
</script>

<div class="menu">
	<button onclick={previous} title="previous button" class="menu-btn">
		<ArrowLeftIcon />
	</button>
	<div class=" border-border border-l"></div>
	<button title="paginate button">
		<p class="text-card-foreground m-0 min-w-21 px-2 text-center text-sm font-medium tabular-nums">
			{page} / {totalPage}
		</p>
	</button>
	<div class=" border-border border-l"></div>
	<button onclick={next} title="next button" class="menu-btn">
		<ArrowRightIcon />
	</button>
</div>
