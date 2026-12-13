import { DorishaSystem } from './specs/DorishaSystem.nitro'
import { createSystem } from './system'

const system = createSystem(DorishaSystem)

/** Device pixels per point, read once. */
export const getDisplayScale: () => number = system.getDisplayScale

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
