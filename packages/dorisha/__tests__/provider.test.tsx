import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from 'bun:test'
import type { FontAsset } from 'nitro-ui-renderer'
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer'
import { UnistylesRuntime } from 'unistyles'
import { defineFontFamily, defineDorisha, type DorishaSettings } from '../src/config'
import { getActiveFontMetrics, useFont, useFontMetrics } from '../src/fonts'
import { DEFAULT_FONT_METRICS } from '../src/fonts/metrics'
import { Surface, useMaterial } from '../src/material'
import {
	DorishaProvider,
	updatePalette,
	updateTheme,
	useAppearance,
	useDisplayMode,
	useFontFamily,
	usePalette,
	useTheme,
	useThemeName,
} from '../src/theme'
import { getPlatformColorScheme, resetPlatformColorScheme, setReduceTransparency } from '../src/testing'
import { device } from './support/setup'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

/** A store like an app's: settings plus subscribers. */
function createStore(initial: DorishaSettings) {
	let state = initial
	const listeners = new Set<() => void>()
	return {
		get: () => state,
		set(next: Partial<DorishaSettings>) {
			state = { ...state, ...next }
			for (const l of listeners) l()
		},
		subscribe(listener: () => void) {
			listeners.add(listener)
			return () => listeners.delete(listener)
		},
		get listeners() {
			return listeners.size
		},
	}
}

const tall = { unitsPerEm: 2048, ascent: 0.97, descent: 0.24, lineGap: 0, lineHeight: 1.21 }
const allo = defineFontFamily(
	{ 300: { normal: 'Allo-Regular' as FontAsset, italic: 'Allo-Oblique' as FontAsset }, 600: { normal: 'Allo-Bold' as FontAsset } },
	tall,
)
const figtree = defineFontFamily({ 300: { normal: 'Figtree-Regular' as FontAsset }, 600: { normal: 'Figtree-Bold' as FontAsset } })

const palettes = {
	haze: {
		light: { background: '#ffffff', primary: '#4b0fd6', danger: '#b30077' },
		dark: { background: '#19181c', primary: '#887bff', danger: '#ff066f' },
		oled: { background: '#000000', primary: '#887bff', danger: '#ff066f' },
	},
	ocean: {
		light: { background: '#e1f5fe', primary: '#0288d1', danger: '#d84315' },
		dark: { background: '#19181c', primary: '#4fc3f7', danger: '#ff7043' },
		oled: { background: '#000000', primary: '#4fc3f7', danger: '#ff7043' },
	},
}

let store = createStore({ palette: 'haze', appearance: 'system', font: 'allo' })

function makeDorisha(options: { platformColorScheme?: boolean } = {}) {
	return defineDorisha({
		...options,
		palettes,
		modes: ['light', 'dark', 'oled'],
		fonts: { families: { allo, figtree }, default: 'allo', defaultWeight: 300 },
		materials: (t) => ({ accent: { glass: { tint: t.primary }, solid: { background: t.primary } } }),
		// A new object on every read, like a selector over an app store
		settings: { get: () => ({ ...store.get() }) as never, subscribe: (l) => store.subscribe(l) },
	})
}

let dorisha = makeDorisha()

type Seen = {
	name: string
	primary: string
	palette: string
	mode: string
	appearance: string
	font: string
	face: FontAsset | undefined
	italic: FontAsset | undefined
	metrics: object
	material: string
}

let seen: Seen
let renders = 0

function Probe() {
	renders++
	const theme = useTheme() as Record<string, string>
	seen = {
		name: useThemeName(),
		primary: theme.primary!,
		palette: usePalette(),
		mode: useDisplayMode(),
		appearance: useAppearance(),
		font: useFontFamily(),
		face: useFont(600),
		italic: useFont(undefined, true),
		metrics: useFontMetrics(),
		material: useMaterial('accent' as never).kind,
	}
	return null
}

let root: ReactTestRenderer | undefined

async function mount(withProvider = true) {
	await act(async () => {
		root = create(withProvider ? <DorishaProvider config={dorisha as never}>{<Probe />}</DorishaProvider> : <Probe />)
	})
}

let setTheme: ReturnType<typeof spyOn>

beforeEach(() => {
	store = createStore({ palette: 'haze', appearance: 'system', font: 'allo' })
	dorisha = makeDorisha()
	device.colorScheme = 'light'
	renders = 0
	setTheme = spyOn(UnistylesRuntime, 'setTheme').mockImplementation(() => {})
})

afterEach(async () => {
	await act(async () => root?.unmount())
	root = undefined
	setTheme.mockRestore()
})

describe('DorishaProvider', () => {
	it('resolves the theme from the settings source and applies it to Unistyles', async () => {
		store.set({ palette: 'ocean', appearance: 'oled' })
		await mount()
		expect(seen).toMatchObject({
			name: 'ocean_oled',
			primary: '#4fc3f7',
			palette: 'ocean',
			mode: 'oled',
			appearance: 'oled',
		})
		expect(setTheme).toHaveBeenLastCalledWith('ocean_oled')
	})

	it('follows the system colour scheme when the appearance is system', async () => {
		device.colorScheme = 'dark'
		await mount()
		expect(seen.name).toBe('haze_dark')
		expect(seen.appearance).toBe('system')
	})

	it('switches theme when the store changes, everywhere at once', async () => {
		await mount()
		expect(seen.name).toBe('haze_light')
		await act(async () => store.set({ palette: 'ocean', appearance: 'dark' }))
		expect(seen.name).toBe('ocean_dark')
		expect(seen.primary).toBe('#4fc3f7')
		expect(setTheme).toHaveBeenLastCalledWith('ocean_dark')
	})

	it("tells the platform the user's choice, and the scheme in use for the status bar", async () => {
		await mount()
		expect(getPlatformColorScheme()).toEqual({ chosen: 'system', inUse: 'light' })
		await act(async () => store.set({ appearance: 'oled' }))
		expect(getPlatformColorScheme()).toEqual({ chosen: 'dark', inUse: 'dark' })
		await act(async () => store.set({ appearance: 'light' }))
		expect(getPlatformColorScheme()).toEqual({ chosen: 'light', inUse: 'light' })
		await act(async () => store.set({ appearance: 'system' }))
		expect(getPlatformColorScheme()).toEqual({ chosen: 'system', inUse: 'light' })
	})

	it('leaves the platform to the device when the config opts out', async () => {
		dorisha = makeDorisha({ platformColorScheme: false })
		resetPlatformColorScheme()
		store.set({ appearance: 'dark' })
		await mount()
		expect(seen.name).toBe('haze_dark')
		expect(getPlatformColorScheme()).toBeUndefined()
	})

	it('does not render again for an unrelated store update with equal settings', async () => {
		await mount()
		const before = renders
		await act(async () => store.set({}))
		expect(renders).toBe(before)
	})

	it('switches font family: faces, metrics and the line-box metrics', async () => {
		await mount()
		expect(seen.face).toBe('Allo-Bold' as FontAsset)
		expect(seen.italic).toBe('Allo-Oblique' as FontAsset)
		expect(seen.metrics).toBe(tall)
		expect(getActiveFontMetrics()).toBe(tall)

		await act(async () => store.set({ font: 'figtree' }))
		expect(seen.font).toBe('figtree')
		expect(seen.face).toBe('Figtree-Bold' as FontAsset)
		expect(seen.italic).toBe('Figtree-Regular' as FontAsset)
		expect(seen.metrics).toBe(DEFAULT_FONT_METRICS)
		expect(getActiveFontMetrics()).toBe(DEFAULT_FONT_METRICS)
	})

	it('falls back to the default family for an unknown font name', async () => {
		store.set({ font: 'comic-sans' })
		await mount()
		expect(seen.face).toBe('Allo-Bold' as FontAsset)
	})

	it('resolves materials against the active theme', async () => {
		await mount()
		expect(seen.material).toBe('solid')
	})

	it('unsubscribes from the store when unmounted', async () => {
		await mount()
		expect(store.listeners).toBeGreaterThan(0)
		await act(async () => root?.unmount())
		root = undefined
		expect(store.listeners).toBe(0)
	})
})

describe('without a provider', () => {
	it('reads the config defaults', async () => {
		await mount(false)
		expect(seen.name).toBe('haze_dark')
		expect(seen.font).toBe('allo')
		expect(seen.face).toBe('Allo-Bold' as FontAsset)
	})
})

describe('updateTheme and updatePalette', () => {
	it('change colours at runtime, in Unistyles and for useTheme readers', async () => {
		const updated = spyOn(UnistylesRuntime, 'updateTheme').mockImplementation(() => {})
		try {
			await mount()
			await act(async () => updateTheme('haze_light' as never, (t) => ({ ...t, primary: '#ff0000' })))
			expect(seen.primary).toBe('#ff0000')
			expect(updated).toHaveBeenCalledTimes(1)
			expect(updated.mock.calls[0]![0]).toBe('haze_light')

			await act(async () => updatePalette('ocean' as never, (t, mode) => ({ ...t, primary: `ocean-${mode}` })))
			expect(updated).toHaveBeenCalledTimes(4)
			expect((dorisha.themes as Record<string, { primary: string }>).ocean_oled.primary).toBe('ocean-oled')
			expect(seen.primary).toBe('#ff0000')
		} finally {
			updated.mockRestore()
		}
	})
})

describe('Surface', () => {
	it('draws the solid style, with a tint layered over it, where glass is unsupported', async () => {
		await act(async () => {
			root = create(
				<DorishaProvider config={dorisha as never}>
					<Surface material={'accent' as never} tint={'danger' as never}
						style={{ rotate: 45 }}
					/>
				</DorishaProvider>,
			)
		})
		const surface = root!.root.findByType(Surface).children[0] as ReactTestInstance
		expect((surface.type as { displayName?: string }).displayName).toBe('Unistyles(View)')
		expect(Array.isArray(surface.props.style)).toBe(true)
		const [material, extra] = surface.props.style as unknown[]
		expect(Array.isArray(material)).toBe(true)
		expect(extra).toEqual({ rotate: 45 })
	})
})

describe('materials on a Liquid Glass device', () => {
	const glassModule = { isLiquidGlassSupported: true, LiquidGlassView: () => null }

	beforeEach(() => {
		mock.module('nitro-ui-glass', () => glassModule)
	})

	afterEach(() => {
		mock.module('nitro-ui-glass', () => ({ ...glassModule, isLiquidGlassSupported: false }))
		setReduceTransparency(false)
	})

	it('draws Surface as tinted glass', async () => {
		await act(async () => {
			root = create(
				<DorishaProvider config={dorisha as never}>
					<Surface material={'accent' as never} />
				</DorishaProvider>,
			)
		})
		const surface = root!.root.findByType(Surface).children[0] as ReactTestInstance
		expect(surface.props.tintColor).toBe(0x4b0fd6cc)
		expect(surface.props.effect).toBe('regular')
		expect(surface.props.interactive).toBe(false)
	})

	it('follows Reduce Transparency live when the config asks for solid', async () => {
		;(dorisha as { reduceTransparency: string }).reduceTransparency = 'solid'
		await mount()
		expect(seen.material).toBe('glass')
		await act(async () => setReduceTransparency(true))
		expect(seen.material).toBe('solid')
		await act(async () => setReduceTransparency(false))
		expect(seen.material).toBe('glass')
	})

	it('keeps glass under Reduce Transparency by default, for iOS to make opaque', async () => {
		await mount()
		await act(async () => setReduceTransparency(true))
		expect(seen.material).toBe('glass')
	})
})
