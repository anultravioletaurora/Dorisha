import { afterEach, describe, expect, it } from 'bun:test'
import { lineBoxMetrics, paragraphMetrics, textMeasurementRounding } from '../src/fonts/line-box'
import { DEFAULT_FONT_METRICS } from '../src/fonts/metrics'
import { platform } from './support/setup'

const SCALE = 3
const FIGTREE = DEFAULT_FONT_METRICS
const LINE_BOX = 22

afterEach(() => {
	platform.OS = 'ios'
})

const paddingOf = (metrics: { layout: { paddingBottom?: number } }) => metrics.layout.paddingBottom ?? 0
const boxPixels = (metrics: { lineHeight: number; layout: { paddingBottom?: number } }) =>
	Math.ceil(metrics.lineHeight * SCALE) + paddingOf(metrics) * SCALE

describe('textMeasurementRounding', () => {
	it.each([
		[22, 67],
		[17, 52],
		[44, 133],
		[20.6, 62],
		[22.1, 67],
	])('rounds %d pt up to %d px on @3x like React Native', (points, pixels) => {
		expect(textMeasurementRounding(points) * SCALE).toBeCloseTo(pixels, 6)
	})
})

describe('lineBoxMetrics on iOS @3x', () => {
	it('lays a 16 pt Figtree line out in 67 px (22.33 pt), as React Native does', () => {
		const metrics = lineBoxMetrics(16, LINE_BOX, {}, FIGTREE)
		expect(metrics.lineHeight).toBeCloseTo(20 + 2 / 3, 2)
		expect(paddingOf(metrics) * SCALE).toBeCloseTo(5, 6)
		expect(boxPixels(metrics)).toBeCloseTo(67, 6)
	})

	it.each([
		[12, 22, 67],
		[14, 17, 52],
		[16, 20, 61],
		[20, 25, 76],
		[24, 27, 82],
	])('a %d pt font in a %d pt line box is %d px tall', (fontSize, lineBox, pixels) => {
		expect(boxPixels(lineBoxMetrics(fontSize, lineBox, {}, FIGTREE))).toBeCloseTo(pixels, 6)
	})

	it('keeps the box height whatever the font, and moves only the baseline', () => {
		const tall = { ...FIGTREE, ascent: 0.96875, descent: 0.2412109375, lineHeight: 1.2099609375 }
		const figtree = lineBoxMetrics(16, LINE_BOX, {}, FIGTREE)
		const other = lineBoxMetrics(16, LINE_BOX, {}, tall)
		expect(boxPixels(other)).toBeCloseTo(boxPixels(figtree), 6)
	})

	it('keeps layout it is given', () => {
		expect(lineBoxMetrics(16, LINE_BOX, { flex: 1 }, FIGTREE).layout.flex).toBe(1)
	})

	it('uses a line box smaller than the font as the line height', () => {
		expect(lineBoxMetrics(28, 20, {}, FIGTREE).lineHeight).toBe(20)
	})
})

describe('paragraphMetrics on iOS', () => {
	it('centres every line in the full line box', () => {
		const metrics = paragraphMetrics(14, LINE_BOX, {}, FIGTREE)
		expect(metrics.lineHeight).toBe(LINE_BOX)
		expect('marginTop' in metrics.layout && metrics.layout.marginTop).toBeCloseTo(-(LINE_BOX - 14 * 1.2) / 2, 6)
	})
})

describe('elsewhere', () => {
	it('returns the line box untouched on Android', () => {
		platform.OS = 'android'
		expect(lineBoxMetrics(16, LINE_BOX, { flex: 1 }, FIGTREE)).toEqual({ lineHeight: LINE_BOX, layout: { flex: 1 } })
		expect(paragraphMetrics(16, LINE_BOX, {}, FIGTREE)).toEqual({ lineHeight: LINE_BOX, layout: {} })
	})
})
