import { processColor, type ColorValue } from 'nitro-ui-renderer'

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

const channels = (packed: number) => [(packed >>> 24) & 0xff, (packed >>> 16) & 0xff, (packed >>> 8) & 0xff, packed & 0xff]

const linear = (channel: number) => {
	const c = channel / 255
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

const luminanceOf = ([r, g, b]: number[]) => 0.2126 * linear(r!) + 0.7152 * linear(g!) + 0.0722 * linear(b!)

/**
 * A colour's relative luminance, as WCAG 2 defines it: 0 for black, 1 for white. Alpha is ignored.
 *
 * @param color Any colour value.
 */
export function relativeLuminance(color: ColorValue): number {
	return luminanceOf(channels(processColor(color)))
}

/**
 * The WCAG 2 contrast ratio of `foreground` drawn on `background`, from 1 (none) to 21 (black on white). A
 * translucent foreground is blended over the background first, as it would be on screen.
 *
 * @param foreground The text or icon colour.
 * @param background The colour behind it, taken as opaque.
 *
 * @example contrastRatio('#ffffff', '#4b0fd6') // 9.6
 */
export function contrastRatio(foreground: ColorValue, background: ColorValue): number {
	const back = channels(processColor(background))
	const [r, g, b, a] = channels(processColor(foreground))
	const alpha = a! / 255
	const front = [r!, g!, b!].map((c, i) => c * alpha + back[i]! * (1 - alpha))
	const [lighter, darker] = [luminanceOf(front), luminanceOf(back)].sort((x, y) => y - x)
	return (lighter! + 0.05) / (darker! + 0.05)
}
