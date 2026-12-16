import {
	createContext,
	useContext,
	useLayoutEffect,
	useMemo,
	useRef,
	useSyncExternalStore,
	type ReactNode,
} from 'react'
import { useColorScheme } from 'nitro-ui-renderer'
import { StyleSheet, UnistylesRuntime } from 'unistyles'
import {
	getDorisha,
	type Appearance,
	type DisplayMode,
	type FontFamilyName,
	type PaletteKey,
	type RegisteredDorisha,
	type Dorisha,
	type DorishaSettings,
	type ThemeKey,
	type ThemeName,
	type ThemeValues,
} from '../config'
import { useIncreaseContrast } from '../accessibility'
import { setPlatformColorScheme } from '../native'
import { setActiveFontMetrics } from '../fonts/active'
import { DEFAULT_FONT_METRICS } from '../fonts/metrics'

/** Everything `DorishaProvider` has resolved from the user's settings. */
export interface DorishaState {
	/** The config in use. */
	config: RegisteredDorisha
	/** The theme in use, such as `'haze_dark'`. */
	name: ThemeName
	/** The theme's values: its high-contrast copy while `contrast` is `true`. */
	theme: ThemeValues
	/** Whether the high-contrast copy of the theme is showing, because the user turned on Increase Contrast. */
	contrast: boolean
	/** The palette in use. */
	palette: PaletteKey
	/** The display mode in use, with `'system'` resolved. */
	mode: DisplayMode
	/** The appearance setting as the user chose it, which may be `'system'`. */
	appearance: Appearance<DisplayMode>
	/** The font family in use. */
	font: FontFamilyName
}

const DorishaContext = createContext<DorishaState | null>(null)

const sameSettings = (a: DorishaSettings, b: DorishaSettings) =>
	a.palette === b.palette && a.appearance === b.appearance && a.font === b.font

// Theme values changed by updateTheme. The provider re-reads them when this ticks.
let themeVersion = 0
const themeListeners = new Set<() => void>()
const subscribeThemes = (listener: () => void) => {
	themeListeners.add(listener)
	return () => {
		themeListeners.delete(listener)
	}
}
const getThemeVersion = () => themeVersion

function useSettings(config: Dorisha): Required<DorishaSettings> {
	const last = useRef<DorishaSettings | null>(null)
	const settings = useSyncExternalStore(config.settings.subscribe, () => {
		const next = config.settings.get()
		if (last.current !== null && sameSettings(last.current, next)) return last.current
		last.current = next
		return next
	})
	return {
		palette: settings.palette ?? config.initial.palette,
		appearance: settings.appearance ?? config.initial.appearance,
		font: settings.font ?? config.initial.font,
	}
}

/**
 * Applies the theme and font from your settings source to the app, and keeps them current.
 *
 * Styles from `StyleSheet.create` switch natively without rendering again. Components that read `useTheme()` render
 * again when the theme changes.
 *
 * The platform follows the user's choice as well: the status bar shows dark icons on a light theme and light icons on
 * a dark one, and native sheets, menus and alerts match. Turn this off with `platformColorScheme: false` in
 * `defineDorisha`.
 *
 * @param props.config Your config. Defaults to the one `defineDorisha` last created.
 * @param props.children Your app, which reads the theme through Dorisha's hooks.
 *
 * @example
 * ```tsx
 * <DorishaProvider config={dorisha}>
 *   <App />
 * </DorishaProvider>
 * ```
 */
export function DorishaProvider({ config, children }: { config?: RegisteredDorisha; children?: ReactNode }) {
	const dorisha = (config ?? getDorisha()) as unknown as Dorisha
	const { palette, appearance, font } = useSettings(dorisha)
	const systemScheme = useColorScheme()
	const version = useSyncExternalStore(subscribeThemes, getThemeVersion)
	const increaseContrast = useIncreaseContrast()

	const mode = dorisha.resolveDisplayMode(appearance, systemScheme)
	const name = dorisha.themeName(palette, mode)
	const applied = dorisha.appliedThemeName(name, increaseContrast)
	const contrast = applied !== name
	const family = dorisha.fonts.families[font] ?? dorisha.fonts.families[dorisha.fonts.default]

	// Set during render, so text laid out below this provider measures with the font it draws in.
	setActiveFontMetrics(family?.metrics ?? DEFAULT_FONT_METRICS)

	useLayoutEffect(() => {
		UnistylesRuntime.setTheme(applied as never)
	}, [applied])

	// The platform follows the user's choice too: the status bar, and native sheets, menus and alerts. 'system' stays
	// with the device, which keeps useColorScheme() reporting the device for 'system' to resolve against.
	const scheme = dorisha.colorScheme(palette, mode)
	useLayoutEffect(() => {
		if (!dorisha.platformColorScheme) return
		setPlatformColorScheme(appearance === 'system' ? 'system' : scheme, scheme)
	}, [dorisha, appearance, scheme])

	const value = useMemo(
		() =>
			({
				config: dorisha,
				name,
				theme: contrast ? dorisha.contrastThemes[name] : dorisha.themes[name],
				contrast,
				palette,
				mode,
				appearance,
				font,
			}) as unknown as DorishaState,
		// version: a new object after updateTheme, so readers see the new values.
		[dorisha, name, contrast, palette, mode, appearance, font, version],
	)

	return <DorishaContext.Provider value={value}>{children}</DorishaContext.Provider>
}

function useDorisha(): DorishaState {
	const state = useContext(DorishaContext)
	if (state !== null) return state
	const config = getDorisha() as Dorisha
	const name = config.defaultThemeName
	return {
		config,
		name,
		theme: config.themes[name],
		contrast: false,
		palette: config.initial.palette,
		mode: config.resolveDisplayMode(config.initial.appearance, 'dark'),
		appearance: config.initial.appearance,
		font: config.initial.font,
	} as unknown as DorishaState
}

/** The current theme's values. The component renders again when the theme changes. */
export const useTheme = (): ThemeValues => useDorisha().theme
/** The name of the theme in use, such as `'haze_dark'`. */
export const useThemeName = (): ThemeName => useDorisha().name
/** The palette in use, such as `'haze'`. */
export const usePalette = (): PaletteKey => useDorisha().palette
/** The display mode in use: `'system'` already resolved to light or dark. */
export const useDisplayMode = (): DisplayMode => useDorisha().mode
/** The appearance setting as the user chose it: a display mode, or `'system'`. For the mode in use, see `useDisplayMode`. */
export const useAppearance = (): Appearance<DisplayMode> => useDorisha().appearance
/** The font family in use. */
export const useFontFamily = (): FontFamilyName => useDorisha().font
/**
 * Everything `DorishaProvider` has resolved, in one object. Outside a provider, the config's initial settings.
 * Prefer the narrower hooks, such as `useTheme`, where one is enough.
 */
export const useDorishaState = useDorisha

/**
 * Changes a theme's values at runtime, for colours your app works out as it runs, such as a custom accent.
 * Styles update natively, and `useTheme()` readers render again.
 *
 * @param name The theme to change, such as `'haze_dark'`.
 * @param updater Takes the theme's current values and returns its new ones.
 *
 * @example updateTheme('haze_dark', (theme) => ({ ...theme, primary: accent }))
 */
export function updateTheme<Name extends ThemeName>(
	name: Name,
	updater: (theme: ThemeValues) => ThemeValues,
): void {
	const config = getDorisha() as Dorisha
	const themes = config.themes as Record<string, ThemeValues>
	const next = updater(themes[name]!)
	themes[name] = next
	UnistylesRuntime.updateTheme(name as never, () => next as never)
	config.rebuildContrastTheme(name)
	const contrast = config.contrastThemes[name]
	if (contrast !== undefined) {
		UnistylesRuntime.updateTheme(config.appliedThemeName(name, true) as never, () => contrast as never)
	}
	themeVersion++
	for (const listener of themeListeners) listener()
}

/**
 * `updateTheme` for every mode of one palette.
 *
 * @param palette The palette whose themes to change.
 * @param updater Called once per mode with that mode's current values.
 */
export function updatePalette(
	palette: PaletteKey,
	updater: (theme: ThemeValues, mode: DisplayMode) => ThemeValues,
): void {
	const config = getDorisha() as Dorisha
	for (const mode of config.modes) {
		updateTheme(config.themeName(palette, mode) as ThemeName, (theme) => updater(theme, mode as DisplayMode))
	}
}

/**
 * Styles for any theme key, which switch natively with the theme.
 *
 * @example <View style={themed.background('primary')} />
 */
export const themed = StyleSheet.create((theme) => {
	const values = theme as unknown as Record<string, string>
	return {
		background: (key: ThemeKey) => ({ background: values[key] }),
		border: (key: ThemeKey) => ({ borderColor: values[key] }),
		text: (key: ThemeKey) => ({ color: values[key] }),
	}
})
