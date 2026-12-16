import { Android, iOS, type HybridObject } from 'nitro-core'
import type { AccessibilitySettings } from './AccessibilitySettings'

export * from '#nitro/DorishaSystem'

/** Whether the status bar sits on a light or a dark app. */
export type StatusBarScheme = 'light' | 'dark'

@iOS({ language: 'swift', implementation: { className: 'HybridDorishaSystem' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridDorishaSystem' } })
/** Dorisha's native module: what it reads from the platform. */
export declare class DorishaSystem extends HybridObject {
	/** Device pixels per point. */
	static getDisplayScale(): number
	/** The system accessibility settings, as they are now. */
	static getAccessibilitySettings(): AccessibilitySettings
	/** Sets the one listener called with every setting whenever any of them changes. */
	static setOnAccessibilitySettingsChange(listener: (settings: AccessibilitySettings) => void): void
	/**
	 * Shows dark status bar icons for a light scheme and light icons for a dark one, now and in every window the app
	 * opens its activity in. Android only: iOS's status bar follows the interface style.
	 */
	static setStatusBarScheme(scheme: StatusBarScheme): void
}
