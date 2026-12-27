import { StyleSheet } from 'unistyles'
import type { ColorValue, FontAsset } from 'nitro-ui-renderer'
import type { LiquidGlassEffect } from 'nitro-ui-glass'
import type { FontFamily, FontWeight } from './fonts/family'
import { setActiveFontMetrics } from './fonts/active'
import { DEFAULT_FONT_METRICS } from './fonts/metrics'
import { relativeLuminance } from './color'

export { defineFontFamily, type FontFamily, type FontWeight } from './fonts/family'
export type { FontMetrics } from './fonts/metrics'

type Values = Record<string, ColorValue>

/** The colors of one palette in each display mode. */
export type PaletteModes = Record<string, Values>

/** Whether a display mode is light or dark to the platform: its status bar, and native sheets, menus and alerts. */
export type ColorScheme = 'light' | 'dark'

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
	/** How strongly `tint` colors the glass, from 0 to 1. Defaults to 0.8. */
	tintAlpha?: number
	/** Whether the glass reacts to touches, as a button's does. Defaults to `false`. */
	interactive?: boolean
}

/** Material's touch ripple, on Android. */
export interface RippleMaterial {
	/** The ripple's colour. Defaults to the platform's, Android's own `colorControlHighlight`. */
	color?: ColorValue
}

/** How a material behaves on Android, as Material 3. */
export interface Material3Tier {
	/**
	 * Shows presses with Material's touch ripple, clipped to the surface's corners. `true` uses the platform's colour.
	 * Defaults to the glass tier's `interactive`.
	 */
	ripple?: boolean | RippleMaterial
}

/** A role a surface plays, and how it looks on each tier. Every material needs `solid`. */
export interface Material {
	/** The surface as Liquid Glass. Without it, the material is always `solid`. */
	glass?: GlassMaterial
	/**
	 * The surface on Android, drawn over its `solid` style. Without it, Dorisha derives it from `glass`: interactive
	 * glass gets a ripple.
	 */
	material?: Material3Tier
	/** A style: what the surface looks like without glass. */
	solid: Record<string, unknown>
}

/**
 * `'system'` keeps glass on when Reduce Transparency is on and lets iOS make it opaque.
 * `'solid'` swaps glass for each material's `solid` style instead.
 */
export type ReduceTransparencyPolicy = 'system' | 'solid'

/**
 * `'system'` picks a heavier weight, 200 up, when the user turns on Bold Text, as system fonts do.
 * `'ignore'` keeps the weights you ask for.
 */
export type BoldTextPolicy = 'system' | 'ignore'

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
	/** Each palette's colors per display mode, in any shape your app uses. */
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
		/** What `useFont()` does when the user turns on Bold Text. Defaults to `'system'`. */
		boldText?: BoldTextPolicy
	}
	/** The roles surfaces play, such as `accent` or `backdrop`, worked out from each theme's values. */
	materials?: (theme: PaletteValues<Palettes> & Derived) => Record<Materials, Material>
	/** What glass does when Reduce Transparency is on. Defaults to `'system'`. */
	reduceTransparency?: ReduceTransparencyPolicy
	/**
	 * Changes to a theme for users who turn on Increase Contrast (iOS) or high contrast text (Android), such as
	 * darker text and stronger borders. Dorisha builds a high-contrast copy of every theme with them and switches to
	 * it natively while the setting is on. Without this, themes stay the same.
	 */
	increaseContrast?: (
		theme: PaletteValues<Palettes> & Derived,
		context: { palette: PaletteName<Palettes>; mode: ModeName<Palettes> },
	) => Partial<PaletteValues<Palettes> & Derived>
	/**
	 * Whether each display mode is light or dark to the platform, for modes Dorisha can't tell by itself. `light` and
	 * `dark` are what they say. Any other mode, such as `oled`, is judged by its theme's `background` colour, and is
	 * dark without one.
	 *
	 * @example { sepia: 'light' }
	 */
	colorSchemes?: Partial<Record<ModeName<Palettes>, ColorScheme>>
	/**
	 * Whether `DorishaProvider` tells the platform which display mode the user chose, so the status bar and native
	 * sheets, menus and alerts follow it rather than the device. Defaults to `true`.
	 */
	platformColorScheme?: boolean
	/** Used until settings say otherwise, and when there is no settings source. */
	initial?: Partial<DorishaSettings<PaletteName<Palettes>, ModeName<Palettes>, keyof Families & string>>
	/** Your store of the user's choices. Without one, Dorisha keeps to `initial`. */
	settings?: DorishaSettingsSource<PaletteName<Palettes>, ModeName<Palettes>, keyof Families & string>
}

/** The types a config is built from. `defineDorisha` infers them from its input. */
export interface DorishaTypes {
	/** One theme's values: palette colors plus derived ones. */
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
		/** What `useFont()` does when the user turns on Bold Text. */
		boldText: BoldTextPolicy
	}
	/** Your materials for a theme's values. */
	readonly materials: (theme: T['theme']) => Record<T['material'], Material>
	/** What glass does when Reduce Transparency is on. */
	readonly reduceTransparency: ReduceTransparencyPolicy
	/** The high-contrast copy of each theme, when you gave `increaseContrast`. */
	readonly contrastThemes: Partial<Record<T['themeName'], T['theme']>>
	/**
	 * Recomputes a theme's high-contrast copy from its values, after they change. Does nothing without
	 * `increaseContrast`.
	 *
	 * @param name The theme whose copy to rebuild.
	 */
	rebuildContrastTheme(name: T['themeName']): void
	/**
	 * The name Unistyles knows a theme by: its own, or its high-contrast copy's while Increase Contrast is on and you
	 * gave `increaseContrast`.
	 *
	 * @param name The theme in use.
	 * @param increaseContrast Whether the user turned on Increase Contrast.
	 *
	 * @example dorisha.appliedThemeName('haze_dark', true) // 'haze_dark_contrast'
	 */
	appliedThemeName(name: T['themeName'], increaseContrast: boolean): string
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
	 * Whether a theme is light or dark to the platform: from `colorSchemes`, then the mode's name (`light` or `dark`),
	 * then the theme's `background` colour.
	 *
	 * @param palette A palette's name.
	 * @param mode A display mode's name.
	 *
	 * @example dorisha.colorScheme('haze', 'oled') // 'dark'
	 */
	colorScheme(palette: T['palette'], mode: T['mode']): ColorScheme
	/** Whether `DorishaProvider` tells the platform which display mode the user chose. */
	readonly platformColorScheme: boolean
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

/** One theme's values: your palette's colors plus what `derive` adds. */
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

/**
 * What `getFont` and `useFont` return: always a face once your registered config declares font families, and
 * possibly `undefined` before you register one or when it has none.
 */
export type RegisteredFontAsset = string extends FontFamilyName
	? FontAsset | undefined
	: [FontFamilyName] extends [never]
		? FontAsset | undefined
		: FontAsset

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
	const parts = {} as Record<Name, { palette: PaletteName<Palettes>; mode: ModeName<Palettes> }>
	for (const palette of palettes) {
		for (const mode of modes) {
			const values = input.palettes[palette]![mode] as PaletteValues<Palettes> | undefined
			if (values === undefined) throw new Error(`Palette "${palette}" has no "${mode}" mode.`)
			const name = `${palette}_${mode}` as Name
			themes[name] = { ...values, ...input.derive?.(values) } as Theme
			parts[name] = { palette, mode }
		}
	}

	const contrastThemes: Partial<Record<Name, Theme>> = {}
	const rebuildContrastTheme = (name: Name) => {
		if (input.increaseContrast === undefined) return
		contrastThemes[name] = { ...themes[name], ...input.increaseContrast(themes[name], parts[name]) } as Theme
	}
	for (const name of Object.keys(themes) as Name[]) rebuildContrastTheme(name)
	const contrastName = (name: Name) => `${name}_contrast`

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

	const colorSchemes = (input.colorSchemes ?? {}) as Partial<Record<string, ColorScheme>>
	const colorScheme = (palette: PaletteName<Palettes>, mode: ModeName<Palettes>): ColorScheme => {
		const chosen = colorSchemes[mode]
		if (chosen !== undefined) return chosen
		if (mode === 'light' || mode === 'dark') return mode as ColorScheme
		const background = (themes[themeName(palette, mode)] as Values | undefined)?.background
		if (background === undefined) return 'dark'
		// Light when dark text reads better on it than light text: above the luminance where the two contrast equally.
		return relativeLuminance(background) > 0.179 ? 'light' : 'dark'
	}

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
			boldText: input.fonts?.boldText ?? 'system',
		},
		materials: (input.materials ?? (() => ({}))) as (theme: Theme) => Record<Materials, Material>,
		reduceTransparency: input.reduceTransparency ?? 'system',
		contrastThemes,
		rebuildContrastTheme,
		appliedThemeName: (name: Name, increaseContrast: boolean) =>
			increaseContrast && contrastThemes[name] !== undefined ? contrastName(name) : name,
		themeName,
		resolveDisplayMode,
		resolveThemeName: (appearance, palette, systemScheme) =>
			themeName(palette, resolveDisplayMode(appearance, systemScheme)),
		colorScheme,
		platformColorScheme: input.platformColorScheme ?? true,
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

	const unistylesThemes: Record<string, Theme> = { ...themes }
	for (const [name, theme] of Object.entries(contrastThemes) as [Name, Theme][]) {
		unistylesThemes[contrastName(name)] = theme
	}

	StyleSheet.configure({
		themes: unistylesThemes as never,
		settings: { initialTheme: defaultThemeName as never },
	})

	return dorisha
}
