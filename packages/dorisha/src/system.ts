/** What Dorisha needs from the platform: the native module, or a stand-in in tests. */
export interface SystemSpec {
	/** Device pixels per point. */
	getDisplayScale(): number
	/** iOS's Reduce Transparency setting. */
	isReduceTransparencyEnabled(): boolean
	/** Sets the one listener called when Reduce Transparency is turned on or off. */
	setOnReduceTransparencyChange(listener: (enabled: boolean) => void): void
}

/**
 * Dorisha's platform helpers over `spec`. The package makes one over its native module; tests can pass a stand-in.
 *
 * @param spec The native module, or a stand-in for tests.
 */
export function createSystem(spec: SystemSpec) {
	let displayScale: number | undefined
	const listeners = new Set<(enabled: boolean) => void>()
	let observing = false

	return {
		/** Device pixels per point, read once. */
		getDisplayScale(): number {
			displayScale ??= spec.getDisplayScale()
			return displayScale
		},

		/** iOS's Reduce Transparency setting. Always `false` on Android. */
		isReduceTransparencyEnabled: (): boolean => spec.isReduceTransparencyEnabled(),

		/** Calls `listener` when Reduce Transparency is turned on or off. Returns an unsubscribe function. */
		onReduceTransparencyChange(listener: (enabled: boolean) => void): () => void {
			listeners.add(listener)
			if (!observing) {
				observing = true
				spec.setOnReduceTransparencyChange((enabled) => {
					for (const l of listeners) l(enabled)
				})
			}
			return () => {
				listeners.delete(listener)
			}
		},
	}
}
