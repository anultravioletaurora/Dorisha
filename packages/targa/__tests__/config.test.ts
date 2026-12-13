import { describe, expect, it } from 'bun:test'
import type { FontAsset } from 'nitro-ui-renderer'
import { defineFontFamily, defineTarga, getTarga } from '../src/config'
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

const targa = defineTarga({
	palettes,
	modes: ['light', 'dark', 'oled'],
	derive: (p) => ({ 'background-focus': p.background75 }),
	fonts: { families: { allo, figtree }, default: 'allo', defaultWeight: 300 },
	materials: (t) => ({ accent: { glass: { tint: t.primary }, solid: { background: t.primary } } }),
	initial: { palette: 'haze' },
})

describe('defineTarga', () => {
	it('builds a theme for every palette and mode, with derived values', () => {
		expect(Object.keys(targa.themes)).toEqual([
			'haze_light',
			'haze_dark',
			'haze_oled',
			'ocean_light',
			'ocean_dark',
			'ocean_oled',
		])
		expect(targa.themes.ocean_dark.primary).toBe('#4fc3f7')
		expect(targa.themes.haze_light['background-focus']).toBe('#ffffff')
	})

	it('resolves system appearance to light or dark only', () => {
		expect(targa.resolveThemeName('system', 'haze', 'dark')).toBe('haze_dark')
		expect(targa.resolveThemeName('system', 'ocean', 'light')).toBe('ocean_light')
		expect(targa.resolveThemeName('system', 'haze', null)).toBe('haze_light')
		expect(targa.resolveThemeName('oled', 'ocean', 'light')).toBe('ocean_oled')
		expect(targa.resolveThemeName('light', 'haze', 'dark')).toBe('haze_light')
	})

	it('starts dark when following the system, like an app launching before it knows', () => {
		expect(targa.defaultThemeName).toBe('haze_dark')
		expect(targa.initial).toEqual({ palette: 'haze', appearance: 'system', font: 'allo' })
	})

	it('knows its theme keys', () => {
		expect(targa.isThemeKey('primary')).toBe(true)
		expect(targa.isThemeKey('background-focus')).toBe(true)
		expect(targa.isThemeKey('nope')).toBe(false)
	})

	it("registers itself and makes the default family's metrics active", () => {
		expect(getTarga()).toBe(targa as never)
		expect(getActiveFontMetrics()).toBe(tall)
	})

	it('computes materials from a theme', () => {
		expect(targa.materials(targa.themes.haze_dark).accent.solid).toEqual({ background: '#887bff' })
	})

	it('uses a fixed settings source when given none', () => {
		expect(targa.settings.get()).toEqual(targa.initial)
	})

	it('rejects a palette missing a mode', () => {
		expect(() =>
			defineTarga({
				palettes: { a: { light: palette('#fff', '#000'), dark: palette('#000', '#fff') }, b: { light: palette('#fff', '#000') } },
				modes: ['light', 'dark'],
			} as never),
		).toThrow('Palette "b" has no "dark" mode.')
		defineTarga({ palettes, fonts: { families: { allo, figtree }, default: 'allo' } })
	})
})
