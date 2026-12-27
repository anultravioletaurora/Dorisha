import { mock } from 'bun:test'
import './bun'
import { jsColorMath } from './color-math'
import type { ColorScheme } from './config'
import type { AccessibilitySettings } from './specs/AccessibilitySettings'

/** The settings a device has before a test changes them: everything off, default text size. */
export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = Object.freeze({
	reduceTransparency: false,
	reduceMotion: false,
	boldText: false,
	increaseContrast: false,
	screenReader: false,
	fontScale: 1,
})

let settings: AccessibilitySettings = DEFAULT_ACCESSIBILITY_SETTINGS
let rippleSupported = false
let platformColorScheme: PlatformColorScheme | undefined
const listeners = new Set<(settings: AccessibilitySettings) => void>()

/**
 * Preload this in `bun test` (bunfig.toml `[test] preload`). It loads font metrics like the bundler does and
 * replaces Dorisha's native module: a @3x display with every accessibility setting off, and colour maths in JS.
 */
mock.module(new URL('./native.ts', import.meta.url).pathname, () => ({
	getColorMath: () => jsColorMath,
	getDisplayScale: () => 3,
	setPlatformColorScheme: (chosen: ColorScheme | 'system', inUse: ColorScheme) => {
		platformColorScheme = { chosen, inUse }
	},
	getAccessibilitySettings: () => settings,
	onAccessibilitySettingsChange: (listener: (settings: AccessibilitySettings) => void) => {
		listeners.add(listener)
		return () => {
			listeners.delete(listener)
		}
	},
	isReduceTransparencyEnabled: () => settings.reduceTransparency,
	getRippleSupport: () => rippleSupported,
	RippleView: () => null,
	onReduceTransparencyChange: (listener: (enabled: boolean) => void) => {
		let last = settings.reduceTransparency
		const each = (next: AccessibilitySettings) => {
			if (next.reduceTransparency === last) return
			last = next.reduceTransparency
			listener(last)
		}
		listeners.add(each)
		return () => {
			listeners.delete(each)
		}
	},
}))

/**
 * Changes simulated accessibility settings, as a user would in Settings. Settings you leave out keep their value.
 *
 * @param changes The settings to change, such as `{ boldText: true }`.
 */
export function setAccessibilitySettings(changes: Partial<AccessibilitySettings>): void {
	settings = { ...settings, ...changes }
	for (const listener of listeners) listener(settings)
}

/** Puts every simulated accessibility setting back to its default. Call it after tests that change them. */
export function resetAccessibilitySettings(): void {
	setAccessibilitySettings(DEFAULT_ACCESSIBILITY_SETTINGS)
}

/**
 * Turns the simulated Reduce Transparency setting on or off, as a user would in Settings.
 *
 * @param enabled Whether Reduce Transparency is on.
 */
export function setReduceTransparency(enabled: boolean): void {
	setAccessibilitySettings({ reduceTransparency: enabled })
}

/** What `DorishaProvider` last told the platform. */
export interface PlatformColorScheme {
	/** The scheme of the display mode the user chose, or `'system'` when it's left to the device. */
	chosen: ColorScheme | 'system'
	/** The scheme of the display mode showing, which the status bar icons contrast with. */
	inUse: ColorScheme
}

/** What `DorishaProvider` last told the platform about the colour scheme, or `undefined` before it has. */
export function getPlatformColorScheme(): PlatformColorScheme | undefined {
	return platformColorScheme
}

/** Forgets what `DorishaProvider` told the platform, so a test can check whether it says anything. */
export function resetPlatformColorScheme(): void {
	platformColorScheme = undefined
}

/**
 * Simulates a device that draws Material's touch ripple, as an Android build with Dorisha's native ripple does.
 * Devices don't draw it until you call this.
 *
 * @param supported Whether the device draws the ripple.
 */
export function setRippleSupported(supported: boolean): void {
	rippleSupported = supported
}
