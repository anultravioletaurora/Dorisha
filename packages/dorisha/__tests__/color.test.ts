import { describe, expect, it } from 'bun:test'
import { glassTint, withAlpha } from '../src/color'

describe('colour', () => {
	it('replaces alpha', () => {
		expect(withAlpha('#887BFF', 0.5)).toBe(0x887bff80)
		expect(withAlpha('rgba(25, 24, 28, 1)', 0)).toBe(0x19181c00)
		expect(withAlpha('#887BFF', 2)).toBe(0x887bffff)
	})

	it("tints glass at 0xcc alpha, as Re-Jellify's glassTint did", () => {
		expect(glassTint('#887BFF')).toBe(0x887bffcc)
		expect(glassTint('#4b0fd6ff')).toBe(0x4b0fd6cc)
	})
})
