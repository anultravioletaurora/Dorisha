// Compiled by `bun run typecheck` with its own tsconfig, so this registration doesn't leak into other tests.
import type { FontAsset } from 'nitro-ui-renderer'
import { defineFontFamily, defineDorisha, type Register as _Register } from '../../src/config'
import type {
	DisplayMode,
	FontFamilyName,
	MaterialName,
	PaletteKey,
	ThemeKey,
	ThemeName,
	ThemeValues,
} from '../../src/config'
import { useTheme, useThemeName, updateTheme, themed } from '../../src/theme'
import { useMaterial } from '../../src/material'
import { getFont, useFont } from '../../src/fonts'

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
const assert = <T extends true>() => undefined as unknown as T

const dorisha = defineDorisha({
	palettes: {
		haze: {
			light: { background: '#fff', primary: '#4b0fd6' },
			dark: { background: '#000', primary: '#887bff' },
		},
		ocean: {
			light: { background: '#e1f5fe', primary: '#0288d1' },
			dark: { background: '#000', primary: '#4fc3f7' },
		},
	},
	derive: (p) => ({ 'background-focus': p.background }),
	fonts: { families: { allo: defineFontFamily({ 400: { normal: 'Allo' as FontAsset } }) }, default: 'allo' },
	materials: (t) => ({ accent: { solid: { background: t.primary } } }),
})

declare module '../../src/config' {
	interface Register {
		dorisha: typeof dorisha
	}
}

assert<Equal<ThemeName, 'haze_light' | 'haze_dark' | 'ocean_light' | 'ocean_dark'>>()
assert<Equal<PaletteKey, 'haze' | 'ocean'>>()
assert<Equal<DisplayMode, 'light' | 'dark'>>()
assert<Equal<FontFamilyName, 'allo'>>()
assert<Equal<MaterialName, 'accent'>>()
assert<Equal<ThemeKey, 'background' | 'primary' | 'background-focus'>>()
assert<Equal<ThemeValues['primary'], string>>()
assert<Equal<ReturnType<typeof useThemeName>, ThemeName>>()
assert<Equal<ReturnType<typeof useTheme>, ThemeValues>>()
assert<Equal<ReturnType<typeof useFont>, FontAsset>>()
assert<Equal<ReturnType<typeof getFont>, FontAsset>>()

themed.background('primary')
updateTheme('ocean_dark', (t) => ({ ...t, primary: '#fff' }))
useMaterial('accent')

// @ts-expect-error: not a theme key
themed.background('nope')
// @ts-expect-error: not a theme
updateTheme('forest_dark', (t) => t)
// @ts-expect-error: not a material
useMaterial('chrome')
// @ts-expect-error: not a mode of these palettes
dorisha.resolveThemeName('oled', 'haze', null)

defineDorisha({
	palettes: { a: { light: { x: '#fff' } } },
	// @ts-expect-error: the default font must be one of the families
	fonts: { families: { allo: defineFontFamily({ 400: { normal: 'Allo' as FontAsset } }) }, default: 'figtree' },
})

export type { _Register }
