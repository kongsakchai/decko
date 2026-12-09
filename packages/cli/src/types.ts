export interface ServerOptions {
	port?: number
	quiet?: boolean
}

export interface ExportOptions {
	outDir: string
}

export interface BuildOptions extends ExportOptions {
	includeIndex: boolean
	buildMode: 'shared' | 'isolated' | 'single-file'
}
