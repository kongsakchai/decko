import { EXPLORER_ID, virtualExplorer } from './explorer.js'
import { virtualEntryHTML } from './html.js'
import { virtualMarkdown } from './markdown.js'
import { PRINT_PREFIX, PRINT_SUFFIX, virtualPrint } from './print.js'
import { SLIDE_PREFIX, SLIDE_SUFFIX, virtualSlide } from './slide.js'
import { STYLE_ID, virtualStyle } from './styles.js'
import { defineVirtualModule } from './virtual.js'

export const virtualRoutes = [
	defineVirtualModule({
		suffix: /[\\/]?index\.html$/,
		params: 'module',
		content: virtualEntryHTML
	}),
	defineVirtualModule({
		staticId: EXPLORER_ID,
		content: virtualExplorer
	}),
	defineVirtualModule({
		staticId: STYLE_ID,
		content: virtualStyle
	}),
	defineVirtualModule({
		prefix: SLIDE_PREFIX,
		suffix: SLIDE_SUFFIX,
		params: 'markdown',
		content: virtualSlide
	}),
	defineVirtualModule({
		prefix: PRINT_PREFIX,
		suffix: PRINT_SUFFIX,
		params: 'markdown',
		content: virtualPrint
	}),
	defineVirtualModule({
		suffix: '.md',
		params: 'markdown',
		content: virtualMarkdown,
		extract: (id) => ({ markdown: id })
	})
]
