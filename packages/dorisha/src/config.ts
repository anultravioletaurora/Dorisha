import { StyleSheet } from 'unistyles'
import type { ColorValue } from 'nitro-ui-renderer'
import type { LiquidGlassEffect } from 'nitro-ui-glass'
import type { FontFamily, FontWeight } from './fonts/family'
import { setActiveFontMetrics } from './fonts/active'
import { DEFAULT_FONT_METRICS } from './fonts/metrics'

export { defineFontFamily, type FontFamily, type FontWeight } from './fonts/family'
export type { FontMetrics } from './fonts/metrics'

type Values = Record<string, ColorValue>

/** The colours of one palette in each display mode. */
export type PaletteModes = Record<string, Values>

/** `'system'` follows the device's light or dark setting. */
export type Appearance<Mode extends string = string> = 'system' | Mode

export interface DorishaSettings<Palette extends string = string, Mode extends string = string, Font extends string = string> {
	palette: Palette
	appearance: Appearance<Mode>
	font?: Font
}

/**
 * Where the user's theme choices live: Dorisha reads them, your store owns them.
 *
 * `get` may return a new object each time; Dorisha compares its fields.
 */
export interface DorishaSettingsSource<Palette extends string = string, Mode extends string = string, Font extends string = string> {
	get(): DorishaSettings<Palette, Mode, Font>
	subscribe(listener: () => void): () => void
}

export interface GlassMaterial {
	effect?: LiquidGlassEffect
	tint?: ColorValue
	/** How strongly `tint` colours the glass, from 0 to 1. Defaults to 0.8. */
	tintAlpha?: number
	interactive?: boolean
}

/** A role a surface plays, and how it looks on each tier. Every material needs `solid`. */
export interface Material {
	glass?: GlassMaterial
	/** A style: what the surface looks like without glass. */
	solid: Record<string, unknown>
}

/**
 * `'system'` keeps glass on when Reduce Transparency is on and lets iOS make it opaque.
 * `'solid'` swaps glass for each material's `solid` style instead.
 */
export type ReduceTransparencyPolicy = 'system' | 'solid'

type PaletteName<P> = keyof P & string
type ModeName<P> = { [K in keyof P]: keyof P[K] & string }[keyof P]
type PaletteValues<P> = { [K in keyof P]: P[K][keyof P[K]] }[keyof P]

export interface DorishaInput<
	Palettes extends Record<string, PaletteModes>,
	Derived extends Values,
	Families extends Record<string, FontFamily>,
	Materials extends string,
> {
	/** Each palette's colours per display mode, in any shape your app uses. */
	palettes: Palettes
	/** Mode order. Defaults to the first palette's keys. `'system'` resolves to `'dark'` or `'light'`. */
	modes?: readonly ModeName<Palettes>[]
	/** Extra values computed from each palette, added to every theme. */
	derive?: (palette: PaletteValues<Palettes>) => Derived
	fonts?: {
		families: Families
		default: keyof Families & string
		/** The weight `useFont()` uses when none is given. Defaults to 400. */
		defaultWeight?: FontWeight
	}
	materials?: (theme: PaletteValues<Palettes> & Derived) => Record<Materials, Material>
	reduceTransparency?: ReduceTransparencyPolicy
	/** Used until settings say otherwise, and when there is no settings source. */
	initial?: Partial<DorishaSettings<PaletteName<Palettes>, ModeName<Palettes>, keyof Families & string>>
	settings?: DorishaSettingsSource<PaletteName<Palettes>, ModeName<Palettes>, keyof Families & string>
}

export interface DorishaTypes {
	theme: Values
	themeName: string
	palette: string
	mode: string
	font: string
	material: string
}

export interface Dorisha<T extends DorishaTypes = DorishaTypes> {
	/** Types only: never set. */
	readonly $types?: T
	readonly themes: Record<T['themeName'], T['theme']>
	readonly palettes: readonly T['palette'][]
	readonly modes: readonly T['mode'][]
	readonly defaultThemeName: T['themeName']
	readonly initial: Required<DorishaSettings<T['palette'], T['mode'], T['font']>>
	readonly settings: DorishaSettingsSource<T['palette'], T['mode'], T['font']>
	readonly fonts: {
		families: Record<T['font'], FontFamily>
		default: T['font']
		defaultWeight: FontWeight
	}
	readonly materials: (theme: T['theme']) => Record<T['material'], Material>
	readonly reduceTransparency: ReduceTransparencyPolicy
	themeName(palette: T['palette'], mode: T['mode']): T['themeName']
	resolveDisplayMode(appearance: Appearance<T['mode']>, systemScheme: 'light' | 'dark' | null | undefined): T['mode']
	resolveThemeName(
		appearance: Appearance<T['mode']>,
		palette: T['palette'],
		systemScheme: 'light' | 'dark' | null | undefined,
	): T['themeName']
	isThemeKey(key: string): key is keyof T['theme'] & string
	readonly themeKeys: readonly (keyof T['theme'] & string)[]
}

/**
 * Register your config so every hook and helper is typed by it:
 *
 * ```ts
 * declare module 'dorisha' {
 *   interface Register { dorisha: typeof dorisha }
 * }
 * ```
 */
// biome-ignore lint: an interface for declaration merging
export interface Register {}

export type RegisteredDorisha = Register extends { dorisha: infer T } ? T : Dorisha
export type RegisteredTypes = RegisteredDorisha extends Dorisha<infer T> ? T : DorishaTypes

export type ThemeValues = RegisteredTypes['theme']
export type ThemeKey = keyof ThemeValues & string
export type ThemeName = RegisteredTypes['themeName']
export type PaletteKey = RegisteredTypes['palette']
export type DisplayMode = RegisteredTypes['mode']
export type FontFamilyName = RegisteredTypes['font']
export type MaterialName = RegisteredTypes['material']

let registered: Dorisha | undefined

/** The config `defineDorisha` last created. */
export function getDorisha(): Dorisha {
	if (registered === undefined) throw new Error('Dorisha is not configured: call defineDorisha() before rendering.')
	return registered
}

const fixedSource = (settings: DorishaSettings): DorishaSettingsSource => ({
	get: () => settings,
	subscribe: () => () => {},
})

/**
 * Declares your app's themes, fonts and materials, and configures Unistyles with them.
 *
 * Every palette × mode pair becomes a Unistyles theme named `${palette}_${mode}`.
 */
export function defineDorisha<
	const Palettes extends Record<string, PaletteModes>,
	Derived extends Values = {},
	Families extends Record<string, FontFamily> = {},
	Materials extends string = never,
>(
	input: DorishaInput<Palettes, Derived, Families, Materials>,
): Dorisha<{
	theme: PaletteValues<Palettes> & Derived
	themeName: `${PaletteName<Palettes>}_${ModeName<Palettes>}`
	palette: PaletteName<Palettes>
	mode: ModeName<Palettes>
	font: keyof Families & string
	material: Materials
}> {
	type Name = `${PaletteName<Palettes>}_${ModeName<Palettes>}`
	type Theme = PaletteValues<Palettes> & Derived

	const palettes = Object.keys(input.palettes) as PaletteName<Palettes>[]
	if (palettes.length === 0) throw new Error('defineDorisha needs at least one palette.')
	const modes = (input.modes ?? Object.keys(input.palettes[palettes[0]!]!)) as ModeName<Palettes>[]

	const themes = {} as Record<Name, Theme>
	for (const palette of palettes) {
		for (const mode of modes) {
			const values = input.palettes[palette]![mode] as PaletteValues<Palettes> | undefined
			if (values === undefined) throw new Error(`Palette "${palette}" has no "${mode}" mode.`)
			themes[`${palette}_${mode}` as Name] = { ...values, ...input.derive?.(values) } as Theme
		}
	}

	const families = (input.fonts?.families ?? {}) as Families
	const defaultFont = (input.fonts?.default ?? Object.keys(families)[0]) as keyof Families & string

	const initial = {
		palette: input.initial?.palette ?? palettes[0]!,
		appearance: input.initial?.appearance ?? 'system',
		font: input.initial?.font ?? defaultFont,
	} as Required<DorishaSettings<PaletteName<Palettes>, ModeName<Palettes>, keyof Families & string>>

	const resolveDisplayMode = (
		appearance: Appearance<ModeName<Palettes>>,
		systemScheme: 'light' | 'dark' | null | undefined,
	): ModeName<Palettes> => {
		if (appearance !== 'system') return appearance
		return (systemScheme === 'dark' ? 'dark' : 'light') as ModeName<Palettes>
	}

	const themeName = (palette: PaletteName<Palettes>, mode: ModeName<Palettes>) => `${palette}_${mode}` as Name

	const defaultThemeName = themeName(
		initial.palette,
		initial.appearance === 'system' ? (modes.includes('dark' as never) ? ('dark' as never) : modes[0]!) : initial.appearance,
	)

	const themeKeys = Object.keys(themes[defaultThemeName]) as (keyof Theme & string)[]

	const dorisha = {
		themes,
		palettes,
		modes,
		defaultThemeName,
		initial,
		settings: input.settings ?? fixedSource(initial),
		fonts: {
			families,
			default: defaultFont,
			defaultWeight: input.fonts?.defaultWeight ?? 400,
		},
		materials: (input.materials ?? (() => ({}))) as (theme: Theme) => Record<Materials, Material>,
		reduceTransparency: input.reduceTransparency ?? 'system',
		themeName,
		resolveDisplayMode,
		resolveThemeName: (appearance, palette, systemScheme) =>
			themeName(palette, resolveDisplayMode(appearance, systemScheme)),
		isThemeKey: (key: string): key is keyof Theme & string => key in themes[defaultThemeName],
		themeKeys,
	} satisfies Dorisha<{
		theme: Theme
		themeName: Name
		palette: PaletteName<Palettes>
		mode: ModeName<Palettes>
		font: keyof Families & string
		material: Materials
	}>

	registered = dorisha as unknown as Dorisha
	setActiveFontMetrics(families[defaultFont]?.metrics ?? DEFAULT_FONT_METRICS)

	StyleSheet.configure({
		themes: themes as never,
		settings: { initialTheme: defaultThemeName as never },
	})

	return dorisha
}
