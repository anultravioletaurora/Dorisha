import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test'
import type { FontAsset } from 'nitro-ui-renderer'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'
import { UnistylesRuntime } from 'unistyles'
import {
	checkContrast,
	useAccessibilitySettings,
	useBoldText,
	useFontScale,
	useIncreaseContrast,
	useReduceMotion,
	useReduceTransparency,
	useScreenReader,
} from '../src/accessibility'
import { CONTRAST_AA, CONTRAST_AA_LARGE, CONTRAST_AAA, contrastRatio, relativeLuminance } from '../src/color'
import { defineDorisha, defineFontFamily } from '../src/config'
import { boldTextWeight, getFont, useFont } from '../src/fonts'
import { DorishaProvider, updateTheme, useDorishaState, useTheme } from '../src/theme'
import { onReduceTransparencyChange } from '../src/native'
import {
	DEFAULT_ACCESSIBILITY_SETTINGS,
	resetAccessibilitySettings,
	setAccessibilitySettings,
	setReduceTransparency,
} from '../src/testing'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const face = (name: string) => name as FontAsset
const figtree = defineFontFamily({
	300: { normal: face('Light') },
	400: { normal: face('Regular') },
	600: { normal: face('SemiBold') },
	900: { normal: face('Black') },
})

const palettes = {
	haze: {
		light: { background: '#ffffff', color: '#767676', primary: '#4b0fd6' },
		dark: { background: '#000000', color: '#8a8a8a', primary: '#887bff' },
	},
}

const define = (extra: Record<string, unknown> = {}) =>
	defineDorisha({
		palettes,
		fonts: { families: { figtree }, default: 'figtree' },
		increaseContrast: (theme: { primary: string }, { mode }: { mode: string }) => ({
			color: mode === 'dark' ? '#ffffff' : '#000000',
			primary: theme.primary,
		}),
		initial: { appearance: 'light' },
		...extra,
	} as never)

let root: ReactTestRenderer | undefined
let setTheme: ReturnType<typeof spyOn>

async function mount(element: React.ReactElement) {
	await act(async () => {
		root = create(element)
	})
}

beforeEach(() => {
	setTheme = spyOn(UnistylesRuntime, 'setTheme').mockImplementation(() => {})
})

afterEach(async () => {
	await act(async () => root?.unmount())
	root = undefined
	setTheme.mockRestore()
	resetAccessibilitySettings()
})

describe('accessibility hooks', () => {
	it('read every setting, and follow changes', async () => {
		let seen: unknown
		function Probe() {
			seen = {
				all: useAccessibilitySettings(),
				reduceMotion: useReduceMotion(),
				reduceTransparency: useReduceTransparency(),
				boldText: useBoldText(),
				increaseContrast: useIncreaseContrast(),
				screenReader: useScreenReader(),
				fontScale: useFontScale(),
			}
			return null
		}
		define()
		await mount(<Probe />)
		expect(seen).toMatchObject({ all: DEFAULT_ACCESSIBILITY_SETTINGS, reduceMotion: false, fontScale: 1 })

		await act(async () =>
			setAccessibilitySettings({
				reduceMotion: true,
				reduceTransparency: true,
				boldText: true,
				increaseContrast: true,
				screenReader: true,
				fontScale: 1.35,
			}),
		)
		expect(seen).toMatchObject({
			reduceMotion: true,
			reduceTransparency: true,
			boldText: true,
			increaseContrast: true,
			screenReader: true,
			fontScale: 1.35,
		})
	})
})

describe('dorisha/testing', () => {
	it('calls Reduce Transparency listeners only when that setting changes, until they unsubscribe', () => {
		const seen: boolean[] = []
		const stop = onReduceTransparencyChange((enabled) => seen.push(enabled))
		setReduceTransparency(true)
		setAccessibilitySettings({ boldText: true })
		setReduceTransparency(false)
		stop()
		setReduceTransparency(true)
		expect(seen).toEqual([true, false])
		resetAccessibilitySettings()
	})
})

describe('Bold Text', () => {
	it('steps a weight up by 200, up to 900', () => {
		expect(boldTextWeight(300)).toBe(500)
		expect(boldTextWeight(400)).toBe(600)
		expect(boldTextWeight(800)).toBe(900)
		expect(boldTextWeight(900)).toBe(900)
	})

	it('makes useFont pick a heavier face while it is on', async () => {
		define()
		let regular: FontAsset | undefined
		let light: FontAsset | undefined
		function Probe() {
			regular = useFont(400)
			light = useFont(300)
			return null
		}
		await mount(<Probe />)
		expect([regular, light]).toEqual([face('Regular'), face('Light')])
		await act(async () => setAccessibilitySettings({ boldText: true }))
		// 300 asks for 500, which this family lacks, so CSS's fallback picks 400.
		expect([regular, light]).toEqual([face('SemiBold'), face('Regular')])
	})

	it("leaves weights alone with boldText: 'ignore'", () => {
		defineDorisha({ palettes, fonts: { families: { figtree }, default: 'figtree', boldText: 'ignore' } })
		expect(getFont('figtree' as never, 400, false, true)).toBe(face('Regular'))
	})
})

describe('Increase Contrast', () => {
	it('builds a high-contrast copy of each theme and registers it with Unistyles', () => {
		const dorisha = define()
		expect(dorisha.contrastThemes.haze_light).toEqual({ background: '#ffffff', color: '#000000', primary: '#4b0fd6' })
		expect(dorisha.contrastThemes.haze_dark?.color).toBe('#ffffff')
		expect(dorisha.appliedThemeName('haze_light', true)).toBe('haze_light_contrast')
		expect(dorisha.appliedThemeName('haze_light', false)).toBe('haze_light')
	})

	it('keeps to the normal themes without increaseContrast', () => {
		const dorisha = defineDorisha({ palettes })
		expect(dorisha.contrastThemes).toEqual({})
		expect(dorisha.appliedThemeName('haze_light', true)).toBe('haze_light')
	})

	it('switches to the high-contrast copy natively while the setting is on', async () => {
		const dorisha = define()
		let state: ReturnType<typeof useDorishaState> | undefined
		function Probe() {
			state = useDorishaState()
			return null
		}
		await mount(
			<DorishaProvider config={dorisha as never}>
				<Probe />
			</DorishaProvider>,
		)
		expect(setTheme).toHaveBeenLastCalledWith('haze_light')
		expect(state?.contrast).toBe(false)

		await act(async () => setAccessibilitySettings({ increaseContrast: true }))
		expect(setTheme).toHaveBeenLastCalledWith('haze_light_contrast')
		expect(state?.name).toBe('haze_light')
		expect(state?.contrast).toBe(true)
		expect((state?.theme as Record<string, string>).color).toBe('#000000')
	})

	it('rebuilds the high-contrast copy when updateTheme changes a theme', async () => {
		const updated = spyOn(UnistylesRuntime, 'updateTheme').mockImplementation(() => {})
		try {
			const dorisha = define()
			let color: string | undefined
			function Probe() {
				color = (useTheme() as Record<string, string>).primary
				return null
			}
			await mount(
				<DorishaProvider config={dorisha as never}>
					<Probe />
				</DorishaProvider>,
			)
			await act(async () => setAccessibilitySettings({ increaseContrast: true }))
			await act(async () => updateTheme('haze_light' as never, (t) => ({ ...t, primary: '#ff0000' })))
			expect(dorisha.contrastThemes.haze_light?.primary).toBe('#ff0000')
			expect(updated.mock.calls.map((call) => call[0])).toEqual(['haze_light', 'haze_light_contrast'])
			expect(color).toBe('#ff0000')
		} finally {
			updated.mockRestore()
		}
	})
})

describe('contrast', () => {
	it('measures relative luminance as WCAG 2 does', () => {
		expect(relativeLuminance('#000000')).toBe(0)
		expect(relativeLuminance('#ffffff')).toBe(1)
		expect(relativeLuminance('#808080')).toBeCloseTo(0.2159, 4)
	})

	it('measures contrast ratios, either way round', () => {
		expect(contrastRatio('#000000', '#ffffff')).toBe(21)
		expect(contrastRatio('#ffffff', '#ffffff')).toBe(1)
		expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
		expect(contrastRatio('#ffffff', '#767676')).toBeCloseTo(4.54, 2)
	})

	it('blends a translucent foreground over the background first', () => {
		expect(contrastRatio('rgba(0, 0, 0, 0)', '#ffffff')).toBe(1)
		// Half-transparent black over white draws as #7f7f7f.
		expect(contrastRatio('rgba(0, 0, 0, 0.5)', '#ffffff')).toBeCloseTo(contrastRatio('#7f7f7f', '#ffffff'), 2)
	})

	it('has the WCAG thresholds', () => {
		expect([CONTRAST_AA_LARGE, CONTRAST_AA, CONTRAST_AAA]).toEqual([3, 4.5, 7])
	})

	it('reports every pair that falls short in a theme, high-contrast copies included', () => {
		const dorisha = define()
		const issues = checkContrast(dorisha as never, [
			{ foreground: 'color' as never, background: 'background' as never },
			{ foreground: 'primary' as never, background: 'background' as never, minimum: CONTRAST_AAA },
		])
		expect(issues).toEqual([
			{ theme: 'haze_dark', foreground: 'primary', background: 'background', minimum: 7, ratio: 6.32 },
			{ theme: 'haze_dark_contrast', foreground: 'primary', background: 'background', minimum: 7, ratio: 6.32 },
		])
	})

	it('reports nothing when every pair passes', () => {
		const dorisha = define()
		expect(checkContrast(dorisha as never, [{ foreground: 'color' as never, background: 'background' as never }])).toEqual(
			[],
		)
	})
})
