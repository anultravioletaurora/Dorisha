import { Platform } from 'nitro-ui-core'
import { getDisplayScale } from '../native'
import { getActiveFontMetrics } from './active'
import type { FontMetrics } from './metrics'

export interface LineBoxLayout {
	flex?: number
	flexShrink?: number
	flexGrow?: number
}

const ceilToPixel = (points: number) => {
	const scale = getDisplayScale()
	return Math.ceil(points * scale - 1e-6) / scale
}

/** Rounds a height up to a device pixel the way React Native's iOS text measurement does (`TextMeasurementRounding.h`). */
export function textMeasurementRounding(points: number): number {
	const scale = getDisplayScale()
	return Math.ceil((points + 0.001) * scale) / scale
}

/**
 * Lays one line of text out in a `lineBox`-point line, with the glyphs centred in it as on the web and in React Native.
 *
 * NitroUI's iOS labels put all the leading above the glyphs. This moves the baseline to where a centred line puts it,
 * from the font's own metrics, and pads the bottom so the view is as tall as the line box. Elsewhere it returns the
 * line box as is.
 */
export function lineBoxMetrics<L extends LineBoxLayout>(
	fontSize: number,
	lineBox: number,
	layout: L = {} as L,
	metrics: FontMetrics = getActiveFontMetrics(),
): { lineHeight: number; layout: L } | { lineHeight: number; layout: L & { paddingBottom: number } } {
	if (Platform.OS !== 'ios') return { lineHeight: lineBox, layout }
	const line = fontSize * metrics.lineHeight
	const ascent = fontSize * metrics.ascent
	const baseline = ceilToPixel((lineBox - line) / 2 + ascent)
	const lineHeight = lineBox > line ? line + baseline - ascent - 0.001 : lineBox
	const paddingBottom = textMeasurementRounding(lineBox) - ceilToPixel(lineHeight)
	return { lineHeight, layout: { ...layout, paddingBottom } }
}

/** `lineBoxMetrics` for text that wraps: every line keeps the full line box. */
export function paragraphMetrics<L extends LineBoxLayout>(
	fontSize: number,
	lineBox: number,
	layout: L = {} as L,
	metrics: FontMetrics = getActiveFontMetrics(),
):
	| { lineHeight: number; layout: L }
	| { lineHeight: number; layout: L & { marginTop: number; paddingBottom: number } } {
	if (Platform.OS !== 'ios') return { lineHeight: lineBox, layout }
	const above = (lineBox - fontSize * metrics.lineHeight) / 2
	return {
		lineHeight: lineBox,
		layout: {
			...layout,
			marginTop: -above,
			paddingBottom: above + textMeasurementRounding(lineBox) - lineBox,
		},
	}
}
