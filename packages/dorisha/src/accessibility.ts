import { useSyncExternalStore } from 'react'
import { CONTRAST_AA, contrastRatio } from './color'
import type { Dorisha, RegisteredDorisha, ThemeKey } from './config'
import { getAccessibilitySettings, onAccessibilitySettingsChange } from './native'
import type { AccessibilitySettings } from './specs/AccessibilitySettings'

export type { AccessibilitySettings } from './specs/AccessibilitySettings'
export { CONTRAST_AA, CONTRAST_AA_LARGE, CONTRAST_AAA, contrastRatio, relativeLuminance } from './color'

/** Every system accessibility setting Dorisha follows. The component renders again when any of them changes. */
export function useAccessibilitySettings(): AccessibilitySettings {
	return useSyncExternalStore(onAccessibilitySettingsChange, getAccessibilitySettings)
}

/** Whether the user asked for less motion: iOS's Reduce Motion, or Android's Remove animations. Skip or shorten animations. */
export const useReduceMotion = (): boolean => useAccessibilitySettings().reduceMotion

/** Whether iOS's Reduce Transparency is on. Always `false` on Android. */
export const useReduceTransparency = (): boolean => useAccessibilitySettings().reduceTransparency

/** Whether the user asked for bolder text. `useFont` already picks heavier weights when it's on. */
export const useBoldText = (): boolean => useAccessibilitySettings().boldText

/** Whether the user asked for more contrast. Dorisha shows your `increaseContrast` themes when it's on. */
export const useIncreaseContrast = (): boolean => useAccessibilitySettings().increaseContrast

/** Whether VoiceOver or TalkBack is running: keep content on screen until it's dismissed, for example. */
export const useScreenReader = (): boolean => useAccessibilitySettings().screenReader

/** How much the user's text size setting scales body text: 1 is the default size. */
export const useFontScale = (): number => useAccessibilitySettings().fontScale

/** A foreground and background pair of theme keys to check, and the contrast it needs. */
export interface ContrastPair {
	/** The text or icon colour. */
	foreground: ThemeKey
	/** The colour behind it. */
	background: ThemeKey
	/** The contrast it needs. Defaults to `CONTRAST_AA`, 4.5, for body text. */
	minimum?: number
}

/** A pair that falls short in one theme. */
export interface ContrastIssue extends Required<ContrastPair> {
	/** The theme, or its high-contrast copy, such as `'haze_dark_contrast'`. */
	theme: string
	/** The contrast the pair has, rounded to two places. */
	ratio: number
}

/**
 * Every place one of `pairs` falls short of its contrast in a theme, high-contrast copies included. Run it in a test
 * so a palette change can't quietly make text hard to read.
 *
 * @param config The config whose themes to check.
 * @param pairs The colour pairs your app draws, such as text on background.
 *
 * @returns The shortfalls: empty when every pair passes in every theme.
 *
 * @example expect(checkContrast(dorisha, [{ foreground: 'color', background: 'background' }])).toEqual([])
 */
export function checkContrast(config: RegisteredDorisha, pairs: readonly ContrastPair[]): ContrastIssue[] {
	const dorisha = config as unknown as Dorisha
	const issues: ContrastIssue[] = []
	const check = (theme: string, values: Record<string, string>) => {
		for (const { foreground, background, minimum = CONTRAST_AA } of pairs) {
			const ratio = contrastRatio(values[foreground]!, values[background]!)
			if (ratio < minimum) {
				issues.push({ theme, foreground, background, minimum, ratio: Math.round(ratio * 100) / 100 })
			}
		}
	}
	for (const [name, values] of Object.entries(dorisha.themes)) {
		check(name, values as Record<string, string>)
		const contrast = dorisha.contrastThemes[name as never]
		if (contrast !== undefined) check(dorisha.appliedThemeName(name as never, true), contrast as Record<string, string>)
	}
	return issues
}
