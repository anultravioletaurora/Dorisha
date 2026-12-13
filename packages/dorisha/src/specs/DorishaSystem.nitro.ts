import { Android, iOS, type HybridObject } from 'nitro-core'
import type { AccessibilitySettings } from './AccessibilitySettings'

export * from '#nitro/DorishaSystem'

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
}
