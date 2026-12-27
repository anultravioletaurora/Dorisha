import { NitroModules } from 'nitro-core'
import { Platform } from 'nitro-ui-core'
import { Appearance, registerView, viewPropsSetters, type SharedViewProps } from 'nitro-ui-renderer'
import type { ColorScheme } from './config'
import type { ColorMath } from './color-math'
import type { AccessibilitySettings } from './specs/AccessibilitySettings'
import { DorishaColor } from './specs/DorishaColor.nitro'
import { DorishaRipple } from './specs/DorishaRipple.nitro'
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

/**
 * Whether this device draws Material's touch ripple: Android, on a build that has Dorisha's native ripple. Apps that
 * update their JavaScript over the air can reach builds from before Dorisha had it.
 */
export function getRippleSupport(): boolean {
	rippleSupport ??= Platform.OS === 'android' && NitroModules.hasHybridClass('dorisha.DorishaRipple')
	return rippleSupport
}

let rippleSupport: boolean | undefined

/** Props for the native ripple view. */
export interface RippleViewProps extends SharedViewProps {
	/** The ripple's colour as `0xRRGGBBAA`, or `undefined` for the platform's. */
	rippleColor?: number
}

declare module 'nitro-ui-renderer' {
	interface ViewDefinitionMap {
		DorishaRipple: { view: DorishaRipple; props: RippleViewProps }
	}
}

/** A view that draws Material's touch ripple over its content on Android, clipped to its corner radius. */
export const RippleView = registerView('DorishaRipple', () => new DorishaRipple(), {
	...viewPropsSetters,
	rippleColor: (view, color) => {
		view.rippleColor = color
	},
})
