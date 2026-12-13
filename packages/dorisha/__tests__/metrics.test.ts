import { describe, expect, it } from 'bun:test'
import { DEFAULT_FONT_METRICS, readFontMetrics } from '../src/fonts/metrics'
import { buildFont } from './support/font'

describe('readFontMetrics', () => {
	it("reads hhea as em fractions, giving Figtree's 0.95 em ascent in a 1.2 em line", () => {
		const metrics = readFontMetrics(buildFont({ unitsPerEm: 1000, hhea: [950, -250, 0] }))
		expect(metrics).toEqual(DEFAULT_FONT_METRICS)
	})

	it('includes the line gap in the line height', () => {
		const metrics = readFontMetrics(buildFont({ unitsPerEm: 2048, hhea: [1984, -494, 100] }))
		expect(metrics.ascent).toBeCloseTo(0.96875, 6)
		expect(metrics.descent).toBeCloseTo(494 / 2048, 6)
		expect(metrics.lineHeight).toBeCloseTo((1984 + 494 + 100) / 2048, 6)
	})

	it('uses the OS/2 typographic metrics when USE_TYPO_METRICS is set', () => {
		const font = buildFont({ unitsPerEm: 1000, hhea: [1100, -300, 0], typo: [800, -200, 200], useTypoMetrics: true })
		expect(readFontMetrics(font)).toMatchObject({ ascent: 0.8, descent: 0.2, lineGap: 0.2, lineHeight: 1.2 })
	})

	it('ignores OS/2 when USE_TYPO_METRICS is not set', () => {
		const font = buildFont({ unitsPerEm: 1000, hhea: [1100, -300, 0], typo: [800, -200, 200] })
		expect(readFontMetrics(font).ascent).toBe(1.1)
	})

	it('falls back to OS/2 when hhea is empty', () => {
		const font = buildFont({ unitsPerEm: 1000, hhea: [0, 0, 0], typo: [900, -300, 0] })
		expect(readFontMetrics(font).lineHeight).toBeCloseTo(1.2, 6)
	})

	it('reads the first font of a collection', () => {
		const font = buildFont({ unitsPerEm: 1000, hhea: [950, -250, 0], collection: true })
		expect(readFontMetrics(font).ascent).toBe(0.95)
	})

	it('rejects files that are not fonts', () => {
		expect(() => readFontMetrics(new Uint8Array(64))).toThrow('Not a TrueType or OpenType font')
	})
})
