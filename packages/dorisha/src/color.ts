import { processColor, type ColorValue } from 'nitro-ui-renderer'

/** A colour as NitroUI's packed 0xRRGGBBAA number. */
export type PackedColor = number

/** Replaces a colour's alpha. `alpha` runs from 0 to 1. */
export function withAlpha(color: ColorValue, alpha: number): PackedColor {
	const byte = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
	return ((processColor(color) & ~0xff) | byte) >>> 0
}

/** The alpha Dorisha tints Liquid Glass with by default, so the material still reads as glass. */
export const GLASS_TINT_ALPHA = 0.8

/** A Liquid Glass tint: the colour at reduced alpha. */
export function glassTint(color: ColorValue, alpha: number = GLASS_TINT_ALPHA): PackedColor {
	return withAlpha(color, alpha)
}
