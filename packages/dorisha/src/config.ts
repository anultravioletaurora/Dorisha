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

/** The user's theme choices, as your settings store holds them. */
export interface DorishaSettings<Palette extends string = string, Mode extends string = string, Font extends string = string> {
	/** The palette in use, such as `'haze'`. */
	palette: Palette
	/** A display mode such as `'dark'`, or `'system'` to follow the device. */
	appearance: Appearance<Mode>
	/** The font family in use. Without one, the config's default family. */
	font?: Font
}

/**
 * Where the user's theme choices live: Dorisha reads them, your store owns them.
 *
 * `get` may return a new object each time; Dorisha compares its fields.
 */
export interface DorishaSettingsSource<Palette extends string = string, Mode extends string = string, Font extends string = string> {
	/** The current settings. Called during render, so keep it cheap. */
	get(): DorishaSettings<Palette, Mode, Font>
	/**
	 * Calls `listener` whenever the settings may have changed. Returns an unsubscribe function.
	 *
	 * @param listener Call this when the user changes a setting.
	 */
	subscribe(listener: () => void): () => void
}

/** How a material looks as Liquid Glass, on iOS 26 and later. */
export interface GlassMaterial {
	/** The Liquid Glass variant. Defaults to `'regular'`. */
	effect?: LiquidGlassEffect
	/** A colour to tint the glass with. Untinted when left out. */
	tint?: ColorValue
	/** How strongly `tint` colours the glass, from 0 to 1. Defaults to 0.8. */
	tintAlpha?: number
	/** Whether the glass reacts to touches, as a button's does. Defaults to `false`. */
	interactive?: boolean
}

/** A role a surface plays, and how it looks on each tier. Every material needs `solid`. */
export interface Material {
	/** The surface as Liquid Glass. Without it, the material is always `solid`. */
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

/** What `defineDorisha` takes: your palettes, fonts, materials and where the user's settings live. */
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
	/** Your font families, by the name your settings store uses for each. */
	fonts?: {
		/** Families made with `defineFontFamily`. */
		families: Families
		/** The family used when settings name none, or one that isn't here. */
		default: keyof Families & string
		/** The weight `useFont()` uses when none is given. Defaults to 400. */
		defaultWeight?: FontWeight
	}
	/** The roles surfaces play, such as `accent` or `backdrop`, worked out from each theme's values. */
	materials?: (theme: PaletteValues<Palettes> & Derived) => Record<Materials, Material>
	/** What glass does when Reduce Transparency is on. Defaults to `'system'`. */
	reduceTransparency?: ReduceTransparencyPolicy
	/** Used until settings say otherwise, and when there is no settings source. */
	initial?: Partial<DorishaSettings<PaletteName<Palettes>, ModeName<Palettes>, keyof Families & string>>
	/** Your store of the user's choices. Without one, Dorisha keeps to `initial`. */
	settings?: DorishaSettingsSource<PaletteName<Palettes>, ModeName<Palettes>, keyof Families & string>
}

/** The types a config is built from. `defineDorisha` infers them from its input. */
export interface DorishaTypes {
	/** One theme's values: palette colours plus derived ones. */
	theme: Values
	/** A theme's name, `${palette}_${mode}`. */
	themeName: string
	/** A palette's name. */
	palette: string
	/** A display mode's name. */
	mode: string
	/** A font family's name. */
	font: string
	/** A material's name. */
	material: string
}

/** A config made by `defineDorisha`: every theme it built, and helpers to pick between them. */
export interface Dorisha<T extends DorishaTypes = DorishaTypes> {
	/** Types only: never set. */
	readonly $types?: T
	/** Every theme, by name: one for each palette in each mode. */
	readonly themes: Record<T['themeName'], T['theme']>
	/** Palette names, in the order you declared them. */
	readonly palettes: readonly T['palette'][]
	/** Display mode names, in order. */
	readonly modes: readonly T['mode'][]
	/** The theme Unistyles starts with, before settings are read: `initial`'s palette in dark mode for `'system'`. */
	readonly defaultThemeName: T['themeName']
	/** The settings used until your settings source says otherwise. */
	readonly initial: Required<DorishaSettings<T['palette'], T['mode'], T['font']>>
	/** Where the user's choices are read from. */
	readonly settings: DorishaSettingsSource<T['palette'], T['mode'], T['font']>
	/** Your font families and which to use by default. */
	readonly fonts: {
		/** Every family, by name. */
		families: Record<T['font'], FontFamily>
		/** The family used when settings name none. */
		default: T['font']
		/** The weight `useFont()` uses when none is given. */
		defaultWeight: FontWeight
	}
	/** Your materials for a theme's values. */
	readonly materials: (theme: T['theme']) => Record<T['material'], Material>
	/** What glass does when Reduce Transparency is on. */
	readonly reduceTransparency: ReduceTransparencyPolicy
	/**
	 * The name of a palette's theme in a mode.
	 *
	 * @param palette A palette's name.
	 * @param mode A display mode.
	 *
	 * @example dorisha.themeName('haze', 'dark') // 'haze_dark'
	 */
	themeName(palette: T['palette'], mode: T['mode']): T['themeName']
	/**
	 * The display mode an appearance setting means: itself, or for `'system'`, `'dark'` when the device is dark and
	 * `'light'` otherwise.
	 *
	 * @param appearance The appearance setting: a display mode, or `'system'`.
	 * @param systemScheme The device's colour scheme, from `useColorScheme()`.
	 */
	resolveDisplayMode(appearance: Appearance<T['mode']>, systemScheme: 'light' | 'dark' | null | undefined): T['mode']
	/**
	 * The theme to show for an appearance setting and palette, on a device in `systemScheme`.
	 *
	 * @param appearance The appearance setting: a display mode, or `'system'`.
	 * @param palette A palette's name.
	 * @param systemScheme The device's colour scheme, from `useColorScheme()`.
	 *
	 * @example dorisha.resolveThemeName('system', 'ocean', 'light') // 'ocean_light'
	 */
	resolveThemeName(
		appearance: Appearance<T['mode']>,
		palette: T['palette'],
		systemScheme: 'light' | 'dark' | null | undefined,
	): T['themeName']
	/**
	 * Whether `key` names a value every theme has, such as `'primary'`.
	 *
	 * @param key The name to check.
	 */
	isThemeKey(key: string): key is keyof T['theme'] & string
	/** The names of every theme's values. */
	readonly themeKeys: readonly (keyof T['theme'] & string)[]
}

/**
 * Register your config so every hook and helper is typed by it:
 *
 * ```ts
 * declare module 'dorisha/config' {
 *   interface Register { dorisha: typeof dorisha }
 * }
 * ```
 */
export interface Register {}

/** The config you registered with `Register`, or the untyped `Dorisha` before you do. */
export type RegisteredDorisha = Register extends { dorisha: infer T } ? T : Dorisha
/** The types of the registered config. */
export type RegisteredTypes = RegisteredDorisha extends Dorisha<infer T> ? T : DorishaTypes

/** One theme's values: your palette's colours plus what `derive` adds. */
export type ThemeValues = RegisteredTypes['theme']
/** The name of one of a theme's values, such as `'primary'`. */
export type ThemeKey = keyof ThemeValues & string
/** A theme's name, `${palette}_${mode}`, such as `'haze_dark'`. */
export type ThemeName = RegisteredTypes['themeName']
/** One of your palettes' names. */
export type PaletteKey = RegisteredTypes['palette']
/** One of your display modes, such as `'light'` or `'dark'`. */
export type DisplayMode = RegisteredTypes['mode']
/** One of your font families' names. */
export type FontFamilyName = RegisteredTypes['font']
/** One of your materials' names. */
export type MaterialName = RegisteredTypes['material']

let registered: Dorisha | undefined

/**
 * The config `defineDorisha` last created.
 *
 * @throws When `defineDorisha` hasn't run yet: import your config before anything that renders.
 */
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
 * Every palette × mode pair becomes a Unistyles theme named `${palette}_${mode}`. Call it once, in a module your
 * entry file imports before rendering, and register the result with `Register`.
 *
 * @param input Your palettes, fonts, materials and settings source. See `DorishaInput` for each field.
 *
 * @example
 * ```ts
 * const dorisha = defineDorisha({
 *   palettes: { haze: { light: hazeLight, dark: hazeDark } },
 *   fonts: { families: { figtree: defineFontFamily(figtreeFaces, figtreeMetrics) }, default: 'figtree' },
 *   materials: (theme) => ({ accent: { glass: { tint: theme.primary }, solid: { background: theme.primary } } }),
 *   settings: { get: () => store.getState(), subscribe: store.subscribe },
 * })
 * ```
 *
 * @throws When there are no palettes, or a palette lacks one of the modes.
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
