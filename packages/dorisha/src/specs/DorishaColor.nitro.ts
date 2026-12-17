import { Android, iOS, type HybridObject } from 'nitro-core'

export * from '#nitro/DorishaColor'

@iOS({ language: 'c++', implementation: { className: 'HybridDorishaColor', include: '<HybridDorishaColor.hpp>' } })
@Android({ language: 'c++', implementation: { className: 'HybridDorishaColor', include: '<HybridDorishaColor.hpp>' } })
/**
 * Dorisha's colour maths, in C++ shared by iOS and Android. Every colour is NitroUI's packed 0xRRGGBBAA number.
 * Call it through `dorisha/color`, which parses colour strings first.
 */
export declare class DorishaColor extends HybridObject {
	/** WCAG 2 relative luminance: 0 for black, 1 for white. Alpha is ignored. */
	static relativeLuminance(color: number): number
	/** WCAG 2 contrast ratio of `foreground` blended over an opaque `background`, from 1 to 21. */
	static contrastRatio(foreground: number, background: number): number
	/** Interpolates from `from` to `to` in OKLab by `amount`, from 0 to 1. Alpha interpolates linearly. */
	static mix(from: number, to: number, amount: number): number
	/** Adds `amount` to OKLab lightness (0 to 1), keeping hue, chroma and alpha. */
	static lighten(color: number, amount: number): number
	/** Subtracts `amount` from OKLab lightness (0 to 1), keeping hue, chroma and alpha. */
	static darken(color: number, amount: number): number
}
