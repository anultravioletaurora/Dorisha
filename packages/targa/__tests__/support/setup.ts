import { mock } from 'bun:test'
import { createContext } from 'react'

export const platform = { OS: 'ios' as 'ios' | 'android' }

/** What `useColorScheme()` returns. */
export const device = { colorScheme: 'light' as 'light' | 'dark' | null }

function processColor(color: number | string): number {
	if (typeof color === 'number') return color >>> 0
	const hex = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(color)
	if (hex) return parseInt(hex[1]! + (hex[2] ?? 'ff'), 16) >>> 0
	const rgb = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/.exec(color)
	if (!rgb) throw new Error(`Invalid color "${color}".`)
	const [r, g, b] = [rgb[1], rgb[2], rgb[3]].map(Number) as [number, number, number]
	const a = Math.round(Number(rgb[4] ?? 1) * 255)
	return ((r << 24) | (g << 16) | (b << 8) | a) >>> 0
}

mock.module('nitro-ui-core', () => ({ Platform: platform }))
mock.module('nitro-ui-glass', () => ({ isLiquidGlassSupported: false, LiquidGlassView: () => null }))
mock.module('nitro-ui-renderer', () => ({
	processColor,
	View: () => null,
	Text: () => null,
	Image: () => null,
	List: () => null,
	MaskedView: () => null,
	ScrollView: () => null,
	ScrollViewContent: () => null,
	TextInput: () => null,
	ViewControllerContext: createContext(undefined),
	viewPropsSetters: {},
	registerView: (name: string) => name,
	registerApp: () => {},
	renderRoot: () => {},
	Appearance: { getColorScheme: () => 'light', addOnColorSchemeChangedListener: () => () => {} },
	useColorScheme: () => device.colorScheme,
	useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
	Application: { supportsShadows: true },
}))
mock.module('nitro-ui-renderer/hybrids', () => ({
	ImageLoader: class {},
	ImageFactory: {},
	Label: class {},
	ImageView: class {},
}))

// react-test-renderer still works on React 19, and says it is deprecated on every create()
const error = console.error
console.error = (...args: unknown[]) => {
	if (typeof args[0] === 'string' && args[0].startsWith('react-test-renderer is deprecated')) return
	error(...args)
}
