import type { AccessibilitySettings } from './specs/AccessibilitySettings'

const SETTING_KEYS = [
	'reduceTransparency',
	'reduceMotion',
	'boldText',
	'increaseContrast',
	'screenReader',
	'fontScale',
] as const satisfies readonly (keyof AccessibilitySettings)[]

const sameSettings = (a: AccessibilitySettings, b: AccessibilitySettings) => SETTING_KEYS.every((key) => a[key] === b[key])

/** What Dorisha needs from the platform: the native module, or a stand-in in tests. */
export interface SystemSpec {
	/** Device pixels per point. */
	getDisplayScale(): number
	/** The system accessibility settings, as they are now. */
	getAccessibilitySettings(): AccessibilitySettings
	/** Sets the one listener called with every setting whenever any of them changes. */
	setOnAccessibilitySettingsChange(listener: (settings: AccessibilitySettings) => void): void
}

/**
 * Dorisha's platform helpers over `spec`. The package makes one over its native module; tests can pass a stand-in.
 *
 * @param spec The native module, or a stand-in for tests.
 */
export function createSystem(spec: SystemSpec) {
	let displayScale: number | undefined
	let settings: AccessibilitySettings | undefined
	const listeners = new Set<(settings: AccessibilitySettings) => void>()
	let observing = false

	const getAccessibilitySettings = (): AccessibilitySettings => {
		// Once observing, the listener keeps this current. Until then, read the platform each time.
		if (observing && settings !== undefined) return settings
		// The platform returns a new object on every read. Keep the last one while nothing in it changed, so
		// useSyncExternalStore sees the same snapshot and doesn't render in a loop.
		const next = spec.getAccessibilitySettings()
		if (settings !== undefined && sameSettings(settings, next)) return settings
		return (settings = next)
	}

	const onAccessibilitySettingsChange = (listener: (settings: AccessibilitySettings) => void): (() => void) => {
		listeners.add(listener)
		if (!observing) {
			observing = true
			settings = spec.getAccessibilitySettings()
			spec.setOnAccessibilitySettingsChange((next) => {
				settings = next
				for (const l of listeners) l(next)
			})
		}
		return () => {
			listeners.delete(listener)
		}
	}

	return {
		/** Device pixels per point, read once. */
		getDisplayScale(): number {
			displayScale ??= spec.getDisplayScale()
			return displayScale
		},

		/** The system accessibility settings. The same object until one of them changes. */
		getAccessibilitySettings,

		/** Calls `listener` with every setting whenever any of them changes. Returns an unsubscribe function. */
		onAccessibilitySettingsChange,

		/** iOS's Reduce Transparency setting. Always `false` on Android. */
		isReduceTransparencyEnabled: (): boolean => getAccessibilitySettings().reduceTransparency,

		/** Calls `listener` when Reduce Transparency is turned on or off. Returns an unsubscribe function. */
		onReduceTransparencyChange(listener: (enabled: boolean) => void): () => void {
			let last = getAccessibilitySettings().reduceTransparency
			return onAccessibilitySettingsChange((next) => {
				if (next.reduceTransparency === last) return
				last = next.reduceTransparency
				listener(last)
			})
		},
	}
}
