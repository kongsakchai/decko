import { VirtualModule } from './types.js'

export function defineVirtualModule(opts: Partial<VirtualModule> & Pick<VirtualModule, 'content'>): VirtualModule {
	const { staticId = '', prefix, suffix, params = '' } = opts

	function matchStart(str?: string) {
		if (!str) return
		if (!prefix) return str
		if (typeof prefix === 'string') {
			return str.startsWith(prefix) ? str.slice(prefix.length) : undefined
		}
		const m = new RegExp(`^(?:${prefix.source})`).exec(str)
		return m ? str.slice(m[0].length) : undefined
	}

	function matchEnd(str?: string) {
		if (!str) return
		if (!suffix) return str
		if (typeof suffix === 'string') {
			return str.endsWith(suffix) ? str.slice(0, -suffix.length) : undefined
		}
		const m = new RegExp(`(?:${suffix.source})$`).exec(str)
		return m ? str.slice(0, -m[0].length) : undefined
	}

	return {
		staticId,
		prefix,
		suffix,
		params,
		extract(id) {
			const key = this.params || 'params'
			const value = staticId || matchEnd(matchStart(id)) || ''
			return { id, [key]: value.replace(/^[/\\]+/, '') }
		},
		match(id) {
			return staticId ? id === staticId : matchEnd(matchStart(id)) != null
		},
		...opts
	}
}
