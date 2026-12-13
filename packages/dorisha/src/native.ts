import type { AccessibilitySettings } from './specs/AccessibilitySettings'
import { DorishaSystem } from './specs/DorishaSystem.nitro'
import { createSystem } from './system'

const system = createSystem(DorishaSystem)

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
