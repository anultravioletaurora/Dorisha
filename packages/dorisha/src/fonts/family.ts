import type { FontAsset } from 'nitro-ui-renderer'
import { DEFAULT_FONT_METRICS, type FontMetrics } from './metrics'

export type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900

export const FONT_WEIGHTS: readonly FontWeight[] = [100, 200, 300, 400, 500, 600, 700, 800, 900]

export interface FontFaceInput {
	normal: FontAsset
	/** Falls back to `normal` when the family has no italic for this weight. */
	italic?: FontAsset
}

export interface FontFace {
	normal: FontAsset
	italic: FontAsset
}

export interface FontFamily {
	/** A face for every weight from 100 to 900: weights the family doesn't declare use the nearest one it does. */
	faces: Record<FontWeight, FontFace>
	metrics: FontMetrics
}

/** The order CSS tries weights in when `weight` is missing (CSS Fonts Level 4, font-weight matching). */
export function weightFallbackOrder(weight: FontWeight): FontWeight[] {
	const lighter = FONT_WEIGHTS.filter((w) => w < weight).reverse()
	const heavier = FONT_WEIGHTS.filter((w) => w > weight)
	if (weight === 400) return [400, 500, ...lighter, ...heavier.filter((w) => w !== 500)]
	if (weight === 500) return [500, 400, ...lighter.filter((w) => w !== 400), ...heavier]
	return weight < 400 ? [weight, ...lighter, ...heavier] : [weight, ...heavier, ...lighter]
}

/**
 * Declares a font family from its faces, keyed by weight.
 *
 * ```ts
 * import metrics from '../assets/fonts/Figtree-Regular.otf?dorisha-metrics'
 * const figtree = defineFontFamily({ 400: { normal: Regular, italic: Italic }, 700: { normal: Bold } }, metrics)
 * ```
 */
export function defineFontFamily(
	faces: Partial<Record<FontWeight, FontFaceInput>>,
	metrics: FontMetrics = DEFAULT_FONT_METRICS,
): FontFamily {
	const declared = FONT_WEIGHTS.filter((w) => faces[w] !== undefined)
	if (declared.length === 0) throw new Error('defineFontFamily needs at least one face.')

	const resolved = {} as Record<FontWeight, FontFace>
	for (const weight of FONT_WEIGHTS) {
		const match = weightFallbackOrder(weight).find((w) => faces[w] !== undefined)!
		const face = faces[match]!
		resolved[weight] = { normal: face.normal, italic: face.italic ?? face.normal }
	}
	return { faces: resolved, metrics }
}

/** Rounds any numeric weight to the nearest of 100–900. */
export function toFontWeight(weight: number): FontWeight {
	const rounded = Math.round(weight / 100) * 100
	return Math.min(900, Math.max(100, rounded)) as FontWeight
}

export function getFontFace(family: FontFamily, weight: number, italic = false): FontAsset {
	const face = family.faces[toFontWeight(weight)]
	return italic ? face.italic : face.normal
}
