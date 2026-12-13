import { mock } from 'bun:test'
import './bun'

/**
 * Preload this in `bun test` (bunfig.toml `[test] preload`). It loads font metrics like the bundler does and
 * replaces Targa's native module: a @3x display with Reduce Transparency off.
 */
mock.module(new URL('./native.ts', import.meta.url).pathname, () => ({
	getDisplayScale: () => 3,
	isReduceTransparencyEnabled: () => false,
	onReduceTransparencyChange: () => () => {},
}))
