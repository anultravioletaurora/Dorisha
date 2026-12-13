import { mock } from 'bun:test'
import './bun'

let reduceTransparency = false
const listeners = new Set<(enabled: boolean) => void>()

/**
 * Preload this in `bun test` (bunfig.toml `[test] preload`). It loads font metrics like the bundler does and
 * replaces Dorisha's native module: a @3x display with Reduce Transparency off.
 */
mock.module(new URL('./native.ts', import.meta.url).pathname, () => ({
	getDisplayScale: () => 3,
	isReduceTransparencyEnabled: () => reduceTransparency,
	onReduceTransparencyChange: (listener: (enabled: boolean) => void) => {
		listeners.add(listener)
		return () => {
			listeners.delete(listener)
		}
	},
}))

/**
 * Turns the simulated Reduce Transparency setting on or off, as a user would in Settings.
 *
 * @param enabled Whether Reduce Transparency is on.
 */
export function setReduceTransparency(enabled: boolean): void {
	reduceTransparency = enabled
	for (const listener of listeners) listener(enabled)
}
