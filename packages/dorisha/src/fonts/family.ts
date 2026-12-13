import type { FontAsset } from 'nitro-ui-renderer'
import { DEFAULT_FONT_METRICS, type FontMetrics } from './metrics'

/** A CSS font weight, from 100 (thin) to 900 (black). */
export type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900

/** Every `FontWeight`, lightest first. */
export const FONT_WEIGHTS: readonly FontWeight[] = [100, 200, 300, 400, 500, 600, 700, 800, 900]

/** The fonts for one weight of a family, as you declare them. */
export interface FontFaceInput {
	/** The upright face. */
	normal: FontAsset
	/** Falls back to `normal` when the family has no italic for this weight. */
	italic?: FontAsset
}

/** The fonts for one weight of a family, with the italic filled in. */
export interface FontFace {
	/** The upright face. */
	normal: FontAsset
	/** The italic face, or the upright one when the family has none. */
	italic: FontAsset
}

/** A font family made by `defineFontFamily`. */
export interface FontFamily {
	/** A face for every weight from 100 to 900: weights the family doesn't declare use the nearest one it does. */
	faces: Record<FontWeight, FontFace>
	/** The family's vertical metrics, which text uses to lay its lines out. */
	metrics: FontMetrics
}

/**
 * The order CSS tries weights in when `weight` is missing (CSS Fonts Level 4, font-weight matching).
 *
 * @param weight The weight asked for.
 */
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
 *
 * @param faces The fonts for each weight the family has. At least one.
 * @param metrics The family's metrics, from a `?dorisha-metrics` import. Defaults to Figtree's.
 * @throws When `faces` is empty.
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

/**
 * Rounds any numeric weight to the nearest of 100–900.
 *
 * @param weight Any number, such as `450` or `1000`.
 */
export function toFontWeight(weight: number): FontWeight {
	const rounded = Math.round(weight / 100) * 100
	return Math.min(900, Math.max(100, rounded)) as FontWeight
}

/**
 * The weight Bold Text asks for in place of `weight`: 200 heavier, at most 900. System fonts get about this much
 * bolder when the user turns it on.
 *
 * @param weight The weight you asked for.
 *
 * @example boldTextWeight(400) // 600
 */
export function boldTextWeight(weight: number): FontWeight {
	return toFontWeight(Math.min(900, toFontWeight(weight) + 200))
}

/**
 * The face of `family` for `weight`, rounded to the nearest of 100–900.
 *
 * @param family A family made by `defineFontFamily`.
 * @param weight Any numeric weight.
 * @param italic Whether to use the italic face. Defaults to `false`.
 */
export function getFontFace(family: FontFamily, weight: number, italic = false): FontAsset {
	const face = family.faces[toFontWeight(weight)]
	return italic ? face.italic : face.normal
}
