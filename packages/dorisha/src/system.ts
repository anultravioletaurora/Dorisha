/** What Dorisha needs from the platform: the native module, or a stand-in in tests. */
export interface SystemSpec {
	getDisplayScale(): number
	isReduceTransparencyEnabled(): boolean
	setOnReduceTransparencyChange(listener: (enabled: boolean) => void): void
}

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
