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
import { setActiveFontMetrics } from '../fonts/active'
import { DEFAULT_FONT_METRICS } from '../fonts/metrics'

export interface DorishaState {
	config: RegisteredDorisha
	name: ThemeName
	theme: ThemeValues
	palette: PaletteKey
	mode: DisplayMode
	appearance: Appearance<DisplayMode>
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
 */
export function DorishaProvider({ config, children }: { config?: RegisteredDorisha; children?: ReactNode }) {
	const dorisha = (config ?? getDorisha()) as unknown as Dorisha
	const { palette, appearance, font } = useSettings(dorisha)
	const systemScheme = useColorScheme()
	const version = useSyncExternalStore(subscribeThemes, getThemeVersion)

	const mode = dorisha.resolveDisplayMode(appearance, systemScheme)
	const name = dorisha.themeName(palette, mode)
	const family = dorisha.fonts.families[font] ?? dorisha.fonts.families[dorisha.fonts.default]

	// Set during render, so text laid out below this provider measures with the font it draws in.
	setActiveFontMetrics(family?.metrics ?? DEFAULT_FONT_METRICS)

	useLayoutEffect(() => {
		UnistylesRuntime.setTheme(name as never)
	}, [name])

	const value = useMemo(
		() =>
			({
				config: dorisha,
				name,
				theme: dorisha.themes[name],
				palette,
				mode,
				appearance,
				font,
			}) as unknown as DorishaState,
		// version: a new object after updateTheme, so readers see the new values.
		[dorisha, name, palette, mode, appearance, font, version],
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
		palette: config.initial.palette,
		mode: config.resolveDisplayMode(config.initial.appearance, 'dark'),
		appearance: config.initial.appearance,
		font: config.initial.font,
	} as unknown as DorishaState
}

/** The current theme's values. The component renders again when the theme changes. */
export const useTheme = (): ThemeValues => useDorisha().theme
export const useThemeName = (): ThemeName => useDorisha().name
export const usePalette = (): PaletteKey => useDorisha().palette
/** The display mode in use: `'system'` already resolved to light or dark. */
export const useDisplayMode = (): DisplayMode => useDorisha().mode
export const useAppearance = (): Appearance<DisplayMode> => useDorisha().appearance
export const useFontFamily = (): FontFamilyName => useDorisha().font
export const useDorishaState = useDorisha

/**
 * Changes a theme's values at runtime, for colours your app works out as it runs, such as a custom accent.
 * Styles update natively, and `useTheme()` readers render again.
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
	themeVersion++
	for (const listener of themeListeners) listener()
}

/** `updateTheme` for every mode of one palette. */
export function updatePalette(
	palette: PaletteKey,
	updater: (theme: ThemeValues, mode: DisplayMode) => ThemeValues,
): void {
	const config = getDorisha() as Dorisha
	for (const mode of config.modes) {
		updateTheme(config.themeName(palette, mode) as ThemeName, (theme) => updater(theme, mode as DisplayMode))
	}
}

/** Styles for any theme key, which switch natively with the theme. */
export const themed = StyleSheet.create((theme) => {
	const values = theme as unknown as Record<string, string>
	return {
		background: (key: ThemeKey) => ({ background: values[key] }),
		border: (key: ThemeKey) => ({ borderColor: values[key] }),
		text: (key: ThemeKey) => ({ color: values[key] }),
	}
})
