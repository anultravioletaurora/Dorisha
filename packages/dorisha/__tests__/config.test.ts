import { describe, expect, it } from 'bun:test'
import type { FontAsset } from 'nitro-ui-renderer'
import { defineFontFamily, defineDorisha, getDorisha } from '../src/config'
import { getActiveFontMetrics } from '../src/fonts/active'
import { buildFont } from './support/font'
import { readFontMetrics } from '../src/fonts/metrics'

const palette = (background: string, primary: string) => ({ background, background75: background, primary })

const palettes = {
	haze: {
		light: palette('#ffffff', '#4b0fd6'),
		dark: palette('#19181c', '#887bff'),
		oled: palette('#000000', '#887bff'),
	},
	ocean: {
		light: palette('#ffffff', '#0288d1'),
		dark: palette('#19181c', '#4fc3f7'),
		oled: palette('#000000', '#4fc3f7'),
	},
}

const tall = readFontMetrics(buildFont({ unitsPerEm: 2048, hhea: [1984, -494, 0] }))
const allo = defineFontFamily({ 400: { normal: 'Allo-Regular' as FontAsset } }, tall)
const figtree = defineFontFamily({ 400: { normal: 'Figtree-Regular' as FontAsset } })

const dorisha = defineDorisha({
	palettes,
	modes: ['light', 'dark', 'oled'],
	derive: (p) => ({ 'background-focus': p.background75 }),
	fonts: { families: { allo, figtree }, default: 'allo', defaultWeight: 300 },
	materials: (t) => ({ accent: { glass: { tint: t.primary }, solid: { background: t.primary } } }),
	initial: { palette: 'haze' },
})

describe('defineDorisha', () => {
	it('builds a theme for every palette and mode, with derived values', () => {
		expect(Object.keys(dorisha.themes)).toEqual([
			'haze_light',
			'haze_dark',
			'haze_oled',
			'ocean_light',
			'ocean_dark',
			'ocean_oled',
		])
		expect(dorisha.themes.ocean_dark.primary).toBe('#4fc3f7')
		expect(dorisha.themes.haze_light['background-focus']).toBe('#ffffff')
	})

	it('resolves system appearance to light or dark only', () => {
		expect(dorisha.resolveThemeName('system', 'haze', 'dark')).toBe('haze_dark')
		expect(dorisha.resolveThemeName('system', 'ocean', 'light')).toBe('ocean_light')
		expect(dorisha.resolveThemeName('system', 'haze', null)).toBe('haze_light')
		expect(dorisha.resolveThemeName('oled', 'ocean', 'light')).toBe('ocean_oled')
		expect(dorisha.resolveThemeName('light', 'haze', 'dark')).toBe('haze_light')
	})

	it('starts dark when following the system, like an app launching before it knows', () => {
		expect(dorisha.defaultThemeName).toBe('haze_dark')
		expect(dorisha.initial).toEqual({ palette: 'haze', appearance: 'system', font: 'allo' })
	})

	it('knows its theme keys', () => {
		expect(dorisha.isThemeKey('primary')).toBe(true)
		expect(dorisha.isThemeKey('background-focus')).toBe(true)
		expect(dorisha.isThemeKey('nope')).toBe(false)
	})

	it("registers itself and makes the default family's metrics active", () => {
		expect(getDorisha()).toBe(dorisha as never)
		expect(getActiveFontMetrics()).toBe(tall)
	})

	it('computes materials from a theme', () => {
		expect(dorisha.materials(dorisha.themes.haze_dark).accent.solid).toEqual({ background: '#887bff' })
	})

	it('uses a fixed settings source when given none', () => {
		expect(dorisha.settings.get()).toEqual(dorisha.initial)
	})

	it('knows light and dark modes by name, and judges others by their background', () => {
		expect(dorisha.colorScheme('haze', 'light')).toBe('light')
		expect(dorisha.colorScheme('haze', 'dark')).toBe('dark')
		expect(dorisha.colorScheme('haze', 'oled')).toBe('dark')
		const sepia = defineDorisha({
			palettes: {
				paper: {
					light: palette('#ffffff', '#000000'),
					sepia: palette('#f4ecd8', '#5b4636'),
					dim: palette('#2b2b2b', '#cccccc'),
				},
			},
		})
		expect(sepia.colorScheme('paper', 'sepia')).toBe('light')
		expect(sepia.colorScheme('paper', 'dim')).toBe('dark')
		expect(sepia.platformColorScheme).toBe(true)
	})

	it('takes a scheme you give a mode over its name or background', () => {
		const custom = defineDorisha({
			palettes: { haze: palettes.haze },
			colorSchemes: { oled: 'light', dark: 'light' },
			platformColorScheme: false,
		})
		expect(custom.colorScheme('haze', 'oled')).toBe('light')
		expect(custom.colorScheme('haze', 'dark')).toBe('light')
		expect(custom.colorScheme('haze', 'light')).toBe('light')
		expect(custom.platformColorScheme).toBe(false)
	})

	it('counts a mode without a background as dark', () => {
		const plain = defineDorisha({ palettes: { mono: { light: { ink: '#000000' }, night: { ink: '#ffffff' } } } })
		expect(plain.colorScheme('mono', 'night')).toBe('dark')
	})

	it('rejects a palette missing a mode', () => {
		expect(() =>
			defineDorisha({
				palettes: { a: { light: palette('#fff', '#000'), dark: palette('#000', '#fff') }, b: { light: palette('#fff', '#000') } },
				modes: ['light', 'dark'],
			} as never),
		).toThrow('Palette "b" has no "dark" mode.')
		defineDorisha({ palettes, fonts: { families: { allo, figtree }, default: 'allo' } })
	})
})
