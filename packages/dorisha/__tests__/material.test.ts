import { describe, expect, it } from 'bun:test'
import { defineDorisha } from '../src/config'
import { resolveMaterial } from '../src/material'

const dorisha = defineDorisha({
	palettes: {
		haze: {
			light: { background: '#ffffff', primary: '#4b0fd6', danger: '#b30077' },
			dark: { background: '#19181c', primary: '#887BFF', danger: '#ff066f' },
		},
	},
	materials: (t) => ({
		accent: { glass: { effect: 'regular', tint: t.primary }, solid: { background: t.primary } },
		backdrop: { glass: { effect: 'clear', interactive: true }, solid: {} },
		flat: { solid: { background: t.background } },
		pressable: { material: { ripple: { color: t.primary } }, solid: { background: t.background } },
		still: { glass: { interactive: true }, material: { ripple: false }, solid: {} },
	}),
})

const theme = dorisha.themes.haze_dark
const glassDevice = { glassSupported: true, reduceTransparency: false }

describe('resolveMaterial', () => {
	it('tints glass with the material colour at 0xcc alpha', () => {
		expect(resolveMaterial(dorisha as never, theme, 'accent', {}, glassDevice)).toEqual({
			kind: 'glass',
			props: { effect: 'regular', interactive: false, tintColor: 0x887bffcc },
		})
	})

	it('leaves untinted glass untinted', () => {
		expect(resolveMaterial(dorisha as never, theme, 'backdrop', {}, glassDevice)).toEqual({
			kind: 'glass',
			props: { effect: 'clear', interactive: true },
		})
	})

	it('takes a theme colour in place of the tint', () => {
		const resolved = resolveMaterial(dorisha as never, theme, 'accent', { tint: 'danger' }, glassDevice)
		expect(resolved.props?.tintColor).toBe(0xff066fcc)
	})

	it('draws solid where glass is unsupported, or the material has none', () => {
		const solid = { glassSupported: false, reduceTransparency: false }
		expect(resolveMaterial(dorisha as never, theme, 'accent', {}, solid).kind).toBe('solid')
		expect(resolveMaterial(dorisha as never, theme, 'flat', {}, glassDevice).kind).toBe('solid')
	})

	it('keeps glass under Reduce Transparency unless the config asks for solid', () => {
		const reduced = { glassSupported: true, reduceTransparency: true }
		expect(resolveMaterial(dorisha as never, theme, 'accent', {}, reduced).kind).toBe('glass')
		const strict = { ...dorisha, reduceTransparency: 'solid' as const }
		expect(resolveMaterial(strict as never, theme, 'accent', {}, reduced).kind).toBe('solid')
	})

	it('names a missing material', () => {
		expect(() => resolveMaterial(dorisha as never, theme, 'nope', {}, glassDevice)).toThrow(
			'Dorisha has no material named "nope".',
		)
	})

	describe('ripples', () => {
		const android = { glassSupported: false, reduceTransparency: false, rippleSupported: true }

		it('ripples interactive glass in the platform colour when there is no Material 3 tier', () => {
			expect(resolveMaterial(dorisha as never, theme, 'backdrop', {}, android)).toEqual({
				kind: 'solid',
				style: expect.anything(),
				ripple: {},
			})
		})

		it("doesn't ripple glass that isn't interactive", () => {
			expect(resolveMaterial(dorisha as never, theme, 'accent', {}, android).ripple).toBeUndefined()
			expect(resolveMaterial(dorisha as never, theme, 'flat', {}, android).ripple).toBeUndefined()
		})

		it('takes the Material 3 tier over the glass', () => {
			expect(resolveMaterial(dorisha as never, theme, 'pressable', {}, android).ripple).toEqual({
				color: 0x887bffff,
			})
			expect(resolveMaterial(dorisha as never, theme, 'still', {}, android).ripple).toBeUndefined()
		})

		it("doesn't ripple where the device can't draw one", () => {
			const noRipple = { glassSupported: false, reduceTransparency: false }
			expect(resolveMaterial(dorisha as never, theme, 'backdrop', {}, noRipple).ripple).toBeUndefined()
			expect(resolveMaterial(dorisha as never, theme, 'pressable', {}, noRipple).ripple).toBeUndefined()
		})

		it('draws glass rather than a ripple where both are supported', () => {
			const both = { glassSupported: true, reduceTransparency: false, rippleSupported: true }
			expect(resolveMaterial(dorisha as never, theme, 'backdrop', {}, both)).toEqual({
				kind: 'glass',
				props: { effect: 'clear', interactive: true },
			})
		})
	})
})
