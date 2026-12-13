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
	getTarga,
	type Appearance,
	type DisplayMode,
	type FontFamilyName,
	type PaletteKey,
	type RegisteredTarga,
	type Targa,
	type TargaSettings,
	type ThemeKey,
	type ThemeName,
	type ThemeValues,
} from '../config'
import { setActiveFontMetrics } from '../fonts/active'
import { DEFAULT_FONT_METRICS } from '../fonts/metrics'

export interface TargaState {
	config: RegisteredTarga
	name: ThemeName
	theme: ThemeValues
	palette: PaletteKey
	mode: DisplayMode
	appearance: Appearance<DisplayMode>
	font: FontFamilyName
}

const TargaContext = createContext<TargaState | null>(null)

const sameSettings = (a: TargaSettings, b: TargaSettings) =>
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

function useSettings(config: Targa): Required<TargaSettings> {
	const last = useRef<TargaSettings | null>(null)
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
export function TargaProvider({ config, children }: { config?: RegisteredTarga; children?: ReactNode }) {
	const targa = (config ?? getTarga()) as unknown as Targa
	const { palette, appearance, font } = useSettings(targa)
	const systemScheme = useColorScheme()
	const version = useSyncExternalStore(subscribeThemes, getThemeVersion)

	const mode = targa.resolveDisplayMode(appearance, systemScheme)
	const name = targa.themeName(palette, mode)
	const family = targa.fonts.families[font] ?? targa.fonts.families[targa.fonts.default]

	// Set during render, so text laid out below this provider measures with the font it draws in.
	setActiveFontMetrics(family?.metrics ?? DEFAULT_FONT_METRICS)

	useLayoutEffect(() => {
		UnistylesRuntime.setTheme(name as never)
	}, [name])

	const value = useMemo(
		() =>
			({
				config: targa,
				name,
				theme: targa.themes[name],
				palette,
				mode,
				appearance,
				font,
			}) as unknown as TargaState,
		// version: a new object after updateTheme, so readers see the new values.
		[targa, name, palette, mode, appearance, font, version],
	)

	return <TargaContext.Provider value={value}>{children}</TargaContext.Provider>
}

function useTarga(): TargaState {
	const state = useContext(TargaContext)
	if (state !== null) return state
	const config = getTarga() as Targa
	const name = config.defaultThemeName
	return {
		config,
		name,
		theme: config.themes[name],
		palette: config.initial.palette,
		mode: config.resolveDisplayMode(config.initial.appearance, 'dark'),
		appearance: config.initial.appearance,
		font: config.initial.font,
	} as unknown as TargaState
}

/** The current theme's values. The component renders again when the theme changes. */
export const useTheme = (): ThemeValues => useTarga().theme
export const useThemeName = (): ThemeName => useTarga().name
export const usePalette = (): PaletteKey => useTarga().palette
/** The display mode in use: `'system'` already resolved to light or dark. */
export const useDisplayMode = (): DisplayMode => useTarga().mode
export const useAppearance = (): Appearance<DisplayMode> => useTarga().appearance
export const useFontFamily = (): FontFamilyName => useTarga().font
export const useTargaState = useTarga

/**
 * Changes a theme's values at runtime, for colours your app works out as it runs, such as a custom accent.
 * Styles update natively, and `useTheme()` readers render again.
 */
export function updateTheme<Name extends ThemeName>(
	name: Name,
	updater: (theme: ThemeValues) => ThemeValues,
): void {
	const config = getTarga() as Targa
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
	const config = getTarga() as Targa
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
