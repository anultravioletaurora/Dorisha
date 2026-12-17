import { processColor, type ColorValue } from 'nitro-ui-renderer'
import { getColorMath } from './native'

// Parsing and alpha are a few bit operations, so they stay in JS. The rest runs in C++ (cpp/ColorMath.hpp).

/** A colour as NitroUI's packed 0xRRGGBBAA number. */
export type PackedColor = number

/**
 * Replaces a colour's alpha. `alpha` runs from 0 to 1.
 *
 * @param color Any colour NitroUI understands.
 * @param alpha The new alpha, from 0 (clear) to 1 (opaque).
 */
export function withAlpha(color: ColorValue, alpha: number): PackedColor {
	const byte = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
	return ((processColor(color) & ~0xff) | byte) >>> 0
}

/** The alpha Dorisha tints Liquid Glass with by default, so the material still reads as glass. */
export const GLASS_TINT_ALPHA = 0.8

/**
 * A Liquid Glass tint: the colour at reduced alpha.
 *
 * @param color The colour to tint with.
 * @param alpha How strongly it tints the glass, from 0 to 1. Defaults to `GLASS_TINT_ALPHA`.
 */
export function glassTint(color: ColorValue, alpha: number = GLASS_TINT_ALPHA): PackedColor {
	return withAlpha(color, alpha)
}

/** WCAG AA's minimum contrast for body text. */
export const CONTRAST_AA = 4.5
/** WCAG AA's minimum contrast for large text (24pt, or 19pt bold) and for icons and other graphics. */
export const CONTRAST_AA_LARGE = 3
/** WCAG AAA's minimum contrast for body text. */
export const CONTRAST_AAA = 7

/**
 * A colour's relative luminance, as WCAG 2 defines it: 0 for black, 1 for white. Alpha is ignored.
 *
 * @param color Any colour value.
 */
export function relativeLuminance(color: ColorValue): number {
	return getColorMath().relativeLuminance(processColor(color))
}

/**
 * The WCAG 2 contrast ratio of `foreground` drawn on `background`, from 1 (none) to 21 (black on white). A
 * translucent foreground is blended over the background first, as it would be on screen.
 *
 * @param foreground The text or icon colour.
 * @param background The colour behind it, taken as opaque.
 *
 * @example contrastRatio('#ffffff', '#4b0fd6') // 9.0
 */
export function contrastRatio(foreground: ColorValue, background: ColorValue): number {
	return getColorMath().contrastRatio(processColor(foreground), processColor(background))
}

/**
 * Makes a colour lighter by raising its OKLab lightness, which tracks how light a colour looks, so the same amount
 * looks like the same step whatever the hue. Hue, chroma and alpha stay. Lightness runs from 0 (black) to 1 (white):
 * going past 1 gives white.
 *
 * @param color Any colour value.
 * @param amount How much lightness to add, from 0 to 1. A tenth is a clear step.
 *
 * @example lighten(theme.primary, 0.1) // a pressed or hovered primary on a dark theme
 */
export function lighten(color: ColorValue, amount: number): PackedColor {
	return getColorMath().lighten(processColor(color), amount)
}

/**
 * Makes a colour darker by lowering its OKLab lightness. The opposite of `lighten`: going past 0 gives black.
 *
 * @param color Any colour value.
 * @param amount How much lightness to take away, from 0 to 1.
 *
 * @example darken(theme.primary, 0.1) // a pressed primary on a light theme
 */
export function darken(color: ColorValue, amount: number): PackedColor {
	return getColorMath().darken(processColor(color), amount)
}

/**
 * A colour between two others, mixed in OKLab so the midpoints don't turn grey or muddy as sRGB mixes do. Alpha
 * mixes linearly.
 *
 * @param from The colour at 0.
 * @param to The colour at 1.
 * @param amount How far from `from` towards `to`, from 0 to 1.
 *
 * @example mix(theme.background, theme.primary, 0.15) // a background tinted with the accent
 */
export function mix(from: ColorValue, to: ColorValue, amount: number): PackedColor {
	return getColorMath().mix(processColor(from), processColor(to), amount)
}
