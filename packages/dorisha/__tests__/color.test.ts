import { describe, expect, it } from 'bun:test'
import { contrastRatio, darken, glassTint, lighten, mix, relativeLuminance, withAlpha } from '../src/color'

describe('colour', () => {
	it('replaces alpha', () => {
		expect(withAlpha('#887BFF', 0.5)).toBe(0x887bff80)
		expect(withAlpha('rgba(25, 24, 28, 1)', 0)).toBe(0x19181c00)
		expect(withAlpha('#887BFF', 2)).toBe(0x887bffff)
	})

	it('tints glass at 0xcc alpha', () => {
		expect(glassTint('#887BFF')).toBe(0x887bffcc)
		expect(glassTint('#4b0fd6ff')).toBe(0x4b0fd6cc)
	})

	it('measures luminance and contrast with WCAG 2', () => {
		expect(relativeLuminance('#ffffff')).toBe(1)
		expect(relativeLuminance('#000000')).toBe(0)
		expect(contrastRatio('#000000', '#ffffff')).toBe(21)
		expect(contrastRatio('#ffffff', '#4b0fd6')).toBeCloseTo(8.98, 2)
		// Half-transparent black on white blends to mid grey first
		expect(contrastRatio('rgba(0, 0, 0, 0.5)', '#ffffff')).toBeCloseTo(4.0, 2)
	})

	it('lightens and darkens in OKLab, keeping alpha', () => {
		expect(lighten('#887BFF', 0.1)).toBe(0xa59bffff)
		expect(darken('#887BFF', 0.1)).toBe(0x6c5bdcff)
		expect(lighten('#887BFF', 0)).toBe(0x887bffff)
		expect(darken('rgba(255, 6, 111, 0.5)', 0.1) & 0xff).toBe(0x80)
		expect(relativeLuminance(darken('#0288D1', 0.2))).toBeLessThan(relativeLuminance('#0288D1'))
	})

	it('reaches black and white past either end', () => {
		expect(lighten('#887BFF', 1)).toBe(0xffffffff)
		expect(darken('rgba(255, 6, 111, 0.5)', 1)).toBe(0x00000080)
	})

	it('mixes in OKLab', () => {
		expect(mix('#000000', '#ffffff', 0)).toBe(0x000000ff)
		expect(mix('#000000', '#ffffff', 1)).toBe(0xffffffff)
		// OKLab's midpoint looks half as light, where sRGB's #808080 looks lighter
		expect(mix('#000000', '#ffffff', 0.5)).toBe(0x636363ff)
		expect(mix('#ff0000', '#0000ff', 0.5)).toBe(0x8c53a2ff)
		expect(mix('#00000000', '#ffffffff', 0.5) & 0xff).toBe(0x80)
		expect(mix('#000000', '#ffffff', 2)).toBe(0xffffffff)
	})
})
