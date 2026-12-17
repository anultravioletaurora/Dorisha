import { Appearance } from 'nitro-ui-renderer'
import type { ColorScheme } from './config'
import type { ColorMath } from './color-math'
import type { AccessibilitySettings } from './specs/AccessibilitySettings'
import { DorishaColor } from './specs/DorishaColor.nitro'
import { DorishaSystem } from './specs/DorishaSystem.nitro'
import { createSystem } from './system'

const system = createSystem(DorishaSystem)

/** The colour maths behind `dorisha/color`, in shared C++. */
export const getColorMath = (): ColorMath => DorishaColor

/** Device pixels per point, read once. */
export const getDisplayScale: () => number = system.getDisplayScale

/** The system accessibility settings. The same object until one of them changes. */
export const getAccessibilitySettings: () => AccessibilitySettings = system.getAccessibilitySettings

/**
 * Calls `listener` with every accessibility setting whenever any of them changes.
 *
 * @param listener Called with the new settings.
 *
 * @returns A function that stops calling `listener`.
 */
export const onAccessibilitySettingsChange: (listener: (settings: AccessibilitySettings) => void) => () => void =
	system.onAccessibilitySettingsChange

/** iOS's Reduce Transparency setting. Always `false` on Android. */
export const isReduceTransparencyEnabled: () => boolean = system.isReduceTransparencyEnabled

/**
 * Calls `listener` when Reduce Transparency is turned on or off.
 *
 * @param listener Called with `true` when it turns on and `false` when it turns off.
 *
 * @returns A function that stops calling `listener`.
 */
export const onReduceTransparencyChange: (listener: (enabled: boolean) => void) => () => void =
	system.onReduceTransparencyChange

/**
 * Tells the platform which colour scheme the user chose, so native sheets, menus and alerts follow it, and shows the
 * status bar icons for the scheme in use: dark on a light app, light on a dark one. `DorishaProvider` calls this.
 *
 * @param chosen The scheme of the display mode the user chose, or `'system'` to leave it to the device.
 * @param inUse The scheme of the display mode showing now.
 */
export function setPlatformColorScheme(chosen: ColorScheme | 'system', inUse: ColorScheme): void {
	Appearance.setColorScheme(chosen === 'system' ? 'auto' : chosen)
	DorishaSystem.setStatusBarScheme(inUse)
}
