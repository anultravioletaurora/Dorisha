import { TargaSystem } from './specs/TargaSystem.nitro'

let displayScale: number | undefined

/** Device pixels per point, read once. */
export function getDisplayScale(): number {
	displayScale ??= TargaSystem.getDisplayScale()
	return displayScale
}

export const isReduceTransparencyEnabled = (): boolean => TargaSystem.isReduceTransparencyEnabled()

const listeners = new Set<(enabled: boolean) => void>()
let observing = false

/** Calls `listener` when Reduce Transparency is turned on or off. Returns an unsubscribe function. */
export function onReduceTransparencyChange(listener: (enabled: boolean) => void): () => void {
	listeners.add(listener)
	if (!observing) {
		observing = true
		TargaSystem.setOnReduceTransparencyChange((enabled) => {
			for (const l of listeners) l(enabled)
		})
	}
	return () => {
		listeners.delete(listener)
	}
}
