import { describe, expect, it } from 'bun:test'
import type { FontAsset } from 'nitro-ui-renderer'
import { defineFontFamily, getFontFace, toFontWeight, weightFallbackOrder } from '../src/fonts/family'
import { DEFAULT_FONT_METRICS } from '../src/fonts/metrics'

const asset = (name: string) => name as FontAsset

describe('defineFontFamily', () => {
	const family = defineFontFamily({
		300: { normal: asset('light'), italic: asset('light-italic') },
		400: { normal: asset('regular') },
		700: { normal: asset('bold'), italic: asset('bold-italic') },
	})

	it('keeps the faces it declares', () => {
		expect(family.faces[300]).toEqual({ normal: asset('light'), italic: asset('light-italic') })
		expect(family.faces[700].italic).toBe(asset('bold-italic'))
	})

	it('uses the normal face where a weight has no italic', () => {
		expect(family.faces[400].italic).toBe(asset('regular'))
	})

	it('fills missing weights the way CSS matches them', () => {
		expect(family.faces[100].normal).toBe(asset('light'))
		expect(family.faces[500].normal).toBe(asset('regular'))
		expect(family.faces[600].normal).toBe(asset('bold'))
		expect(family.faces[900].normal).toBe(asset('bold'))
	})

	it('defaults to Figtree-like metrics', () => {
		expect(family.metrics).toBe(DEFAULT_FONT_METRICS)
	})

	it('needs a face', () => {
		expect(() => defineFontFamily({})).toThrow()
	})

	it('resolves any numeric weight', () => {
		expect(getFontFace(family, 650)).toBe(asset('bold'))
		expect(getFontFace(family, 300, true)).toBe(asset('light-italic'))
		expect(toFontWeight(40)).toBe(100)
		expect(toFontWeight(1000)).toBe(900)
	})
})

describe('weightFallbackOrder', () => {
	it('follows CSS Fonts Level 4', () => {
		expect(weightFallbackOrder(400)).toEqual([400, 500, 300, 200, 100, 600, 700, 800, 900])
		expect(weightFallbackOrder(500)).toEqual([500, 400, 300, 200, 100, 600, 700, 800, 900])
		expect(weightFallbackOrder(300)).toEqual([300, 200, 100, 400, 500, 600, 700, 800, 900])
		expect(weightFallbackOrder(600)).toEqual([600, 700, 800, 900, 500, 400, 300, 200, 100])
	})
})
