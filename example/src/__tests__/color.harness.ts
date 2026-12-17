import { describe, expect, it } from 'nitro-ui-harness'
import { contrastRatio, darken, lighten, mix, relativeLuminance, withAlpha } from 'dorisha/color'
import { jsColorMath } from '../../../packages/dorisha/src/color-math'

// dorisha/color runs its maths in C++ on device. These check it against the JS copy bun's tests use, so the two
// can't drift apart on a real phone.

const LEVELS = [0x00, 0x11, 0x40, 0x80, 0xc8, 0xff]
const COLORS: number[] = []
for (const r of LEVELS) for (const g of [0x00, 0x80, 0xff]) for (const b of LEVELS) COLORS.push(((r << 24) | (g << 16) | (b << 8) | 0xff) >>> 0)
const AMOUNTS = [0, 0.03, 0.1, 0.25, 0.5, 1, 1.5]

/** Each channel within one step: C++ and Hermes may round the last bit of a pow or cbrt differently. */
function expectSameColor(actual: number, expected: number) {
	for (const shift of [24, 16, 8, 0]) {
		const a = (actual >>> shift) & 0xff
		const e = (expected >>> shift) & 0xff
		expect(Math.abs(a - e)).toBeLessThanOrEqual(1)
	}
}

describe('native colour maths', () => {
	it('matches known values', () => {
		expect(lighten('#887BFF', 0.1)).toBe(0xa59bffff)
		expect(darken('#887BFF', 0.1)).toBe(0x6c5bdcff)
		expect(mix('#000000', '#ffffff', 0.5)).toBe(0x636363ff)
		expect(mix('#ff0000', '#0000ff', 0.5)).toBe(0x8c53a2ff)
		expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 6)
		expect(withAlpha('#887BFF', 0.5)).toBe(0x887bff80)
	})

	it(`agrees with the JS copy on relative luminance and contrast for ${COLORS.length} colors`, () => {
		for (const color of COLORS) {
			expect(relativeLuminance(color)).toBeCloseTo(jsColorMath.relativeLuminance(color), 9)
			expect(contrastRatio(color, 0xffffffff)).toBeCloseTo(jsColorMath.contrastRatio(color, 0xffffffff), 9)
			// Half-transparent foregrounds blend over the background first
			const translucent = withAlpha(color, 0.5)
			expect(contrastRatio(translucent, 0x101010ff)).toBeCloseTo(jsColorMath.contrastRatio(translucent, 0x101010ff), 9)
		}
	})

	it('agrees with the JS copy on lighten and darken', () => {
		for (const color of COLORS) {
			for (const amount of AMOUNTS) {
				expectSameColor(lighten(color, amount), jsColorMath.lighten(color, amount))
				expectSameColor(darken(color, amount), jsColorMath.darken(color, amount))
			}
		}
	})

	it('agrees with the JS copy on mix', () => {
		for (let i = 0; i < COLORS.length; i++) {
			const from = COLORS[i]!
			const to = withAlpha(COLORS[(i * 7 + 3) % COLORS.length]!, 0.6)
			for (const amount of [0, 0.25, 0.5, 0.75, 1]) {
				expectSameColor(mix(from, to, amount), jsColorMath.mix(from, to, amount))
			}
		}
	})

	it('keeps alpha, and gives black or white past either end', () => {
		expect(lighten(0x336699cc, 0.1) & 0xff).toBe(0xcc)
		expect(lighten('#887BFF', 2)).toBe(0xffffffff)
		expect(darken('#887BFF', 2)).toBe(0x000000ff)
	})
})
