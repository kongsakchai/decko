import type { Root as HastRoot, RootContent as HastRootContent } from 'hast'
import type { Node, Parent, Root, RootContent } from 'mdast'
import { Raw } from 'mdast-util-to-hast'

export type { Node, Parent, Root, RootContent }

export type Attribute = Record<string, string | number | boolean | (string | number)[] | null | undefined>

export type Data = Record<string, unknown>

export type Directive = Data

interface SlideBase {
	directive?: Directive
}

export interface ParsedSlide extends SlideBase {
	startAt: number
	global?: Directive
	note?: string
}

export interface Header {
	depth: number
	text: string
	index: number
}

export interface ParserContext {
	slides: ParsedSlide[]
	style: string[]
	script: string[]
	data: Data
}

export interface SlideInfo extends SlideBase {
	index: number
	content: string
	note?: string
}

export interface SlideResult {
	slides: SlideInfo[]
	style: string[]
	script: string[]
	data: Directive
}

// Transformers

export interface CodeContext {
	lang: string
	code: string
	meta: string
	nodeAttrs: Attribute
	parser: ParserContext
	slide: ParsedSlide
}

export type CodeHighlighter = (ctx: CodeContext) => Promise<HastRoot | HastRootContent | Raw>

export type CodeContainer = (ctx: CodeContext) => Promise<Parent>

export interface CodeblockOptions {
	highlighter?: CodeHighlighter
	container?: CodeContainer
}

export interface ExtensionContext {
	root: Root
	node: Node
	nodeAttrs: Attribute
	parents: Parent[]

	parser: ParserContext
	currentSlide: ParsedSlide
}

export type Extension = (ctx: ExtensionContext) => void

export interface PostExtension {
	when: (ctx: ExtensionContext) => boolean
	extension: Extension
}

export interface ExtensionOptions {
	extensions?: Extension[]
	postExtensions?: PostExtension[]
}

export interface ContainerOptions {
	customContainer?: string[]
}

export interface Alert {
	title: string
	icon?: string
}

export interface AlertOptions {
	customAlerts?: Record<string, Alert>
}
