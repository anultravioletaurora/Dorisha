/**
 * Colour helpers: alpha, contrast, and lighter, darker or mixed variations of a colour.
 *
 * Every helper takes any colour NitroUI understands (`'#887bff'`, `'rgba(25, 24, 28, 0.75)'`, a packed number) and
 * returns NitroUI's packed 0xRRGGBBAA number, which every style and theme value accepts.
 *
 * ## Two colour models
 *
 * - **Contrast** uses WCAG 2's relative luminance, because that's what accessibility guidelines measure against.
 *   `relativeLuminance` and `contrastRatio` match the spec's formulas exactly.
 * - **Variations** (`lighten`, `darken`, `mix`) use OKLab, Björn Ottosson's perceptual colour space. sRGB numbers don't
 *   track what the eye sees: raising every channel by the same amount looks like a big step on blue and a small one
 *   on yellow, and halfway between red and green in sRGB is a muddy brown. OKLab is built so that equal distances look
 *   like equal differences. Its L axis is perceived lightness from 0 (black) to 1 (white), and its a and b axes carry
 *   hue and colourfulness (green to red, and blue to yellow). Changing L alone keeps the hue, and a straight line
 *   between two colours stays vivid.
 *
 * Both start the same way: sRGB channels are gamma-encoded for display, so they're first decoded to linear light,
 * which is proportional to how much light the screen gives off.
 *
 * ## Where it runs
 *
 * The maths runs in C++ shared by iOS and Android (`cpp/ColorMath.hpp`). `dorisha/testing` puts a JS copy
 * (`src/color-math.ts`) in its place under `bun test`, and Dorisha's own tests check the two agree. Parsing a colour
 * and replacing its alpha are a few bit operations, so they stay in JS.
 *
 * @see {@link https://bottosson.github.io/posts/oklab/ | A perceptual color space for image processing}, Björn
 * Ottosson's introduction to OKLab: why it exists, how it was fitted, and how it blends.
 * @see {@link https://www.w3.org/TR/css-color-4/#ok-lab | CSS Color 4: OKLab and OKLCh}, OKLab as the web
 * standardised it.
 * @see {@link https://www.w3.org/TR/WCAG21/#dfn-relative-luminance | WCAG 2.1: relative luminance} and
 * {@link https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio | contrast ratio}.
 * @see {@link https://en.wikipedia.org/wiki/SRGB#Transfer_function_(%22gamma%22) | sRGB's transfer function}, the
 * gamma curve between stored channels and linear light.
 *
 * @module
 */
import { processColor, type ColorValue } from 'nitro-ui-renderer'
import { getColorMath } from './native'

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

/**
 * WCAG AA's minimum contrast for body text.
 *
 * @see {@link https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html | Understanding WCAG 1.4.3: Contrast
 * (Minimum)}, where the thresholds come from.
 */
export const CONTRAST_AA = 4.5
/** WCAG AA's minimum contrast for large text (24pt, or 19pt bold) and for icons and other graphics. */
export const CONTRAST_AA_LARGE = 3
/** WCAG AAA's minimum contrast for body text. */
export const CONTRAST_AAA = 7

/**
 * A colour's relative luminance, as WCAG 2 defines it: 0 for black, 1 for white. Alpha is ignored.
 *
 * Each sRGB channel is decoded to linear light, then weighted by how much it contributes to brightness. The eye is
 * most sensitive to green, so:
 *
 * ```
 * L = 0.2126 R + 0.7152 G + 0.0722 B
 * ```
 *
 * These are the Rec. 709 luminance weights that sRGB inherits. Luminance measures light, not perceived lightness:
 * mid-grey `#777` is only about 0.18, which is why OKLab, not this, drives `lighten` and `darken`.
 *
 * @param color Any colour value.
 *
 * @see {@link https://www.w3.org/TR/WCAG21/#dfn-relative-luminance | WCAG 2.1: relative luminance}
 * @see {@link https://en.wikipedia.org/wiki/Relative_luminance | Relative luminance} on Wikipedia, for where the
 * weights come from.
 */
export function relativeLuminance(color: ColorValue): number {
	return getColorMath().relativeLuminance(processColor(color))
}

/**
 * The WCAG 2 contrast ratio of `foreground` drawn on `background`, from 1 (none) to 21 (black on white). A
 * translucent foreground is blended over the background first, as it would be on screen.
 *
 * With L1 the lighter colour's relative luminance and L2 the darker's:
 *
 * ```
 * ratio = (L1 + 0.05) / (L2 + 0.05)
 * ```
 *
 * The 0.05 stands in for the glare a real screen reflects, so even pure black gives off some light, and it keeps the
 * ratio finite.
 *
 * @param foreground The text or icon colour.
 * @param background The colour behind it, taken as opaque.
 *
 * @example contrastRatio('#ffffff', '#4b0fd6') // 9.0
 *
 * @see {@link https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio | WCAG 2.1: contrast ratio}
 * @see {@link https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html | Understanding WCAG 1.4.3}, for
 * why 4.5:1 and 3:1.
 */
export function contrastRatio(foreground: ColorValue, background: ColorValue): number {
	return getColorMath().contrastRatio(processColor(foreground), processColor(background))
}

/**
 * Makes a colour lighter by raising its OKLab lightness (L), which tracks how light a colour looks, so the same amount
 * looks like the same step whatever the hue. The a and b axes stay, so hue and chroma (colourfulness) do too, and so
 * does alpha.
 *
 * The colour goes sRGB → linear light → OKLab, L rises by `amount`, then it comes back the same way. L runs from 0
 * (black) to 1 (white), and going past 1 gives white. A light, vivid colour can land outside what sRGB can show;
 * each channel is then clipped to the 0–255 range, which can shift the hue slightly at the extremes.
 *
 * @param color Any colour value.
 * @param amount How much lightness to add, from 0 to 1. A tenth is a clear step.
 *
 * @example lighten(theme.primary, 0.1) // a pressed or hovered primary on a dark theme
 *
 * @see {@link https://bottosson.github.io/posts/oklab/#converting-from-linear-srgb-to-oklab | Converting from linear
 * sRGB to OKLab}, the matrices this uses.
 * @see {@link https://bottosson.github.io/posts/gamutclipping/ | sRGB gamut clipping}, on mapping colours sRGB can't
 * show, and smarter ways than per-channel clipping.
 */
export function lighten(color: ColorValue, amount: number): PackedColor {
	return getColorMath().lighten(processColor(color), amount)
}

/**
 * Makes a colour darker by lowering its OKLab lightness (L). The opposite of `lighten`: hue, chroma and alpha stay,
 * and going past 0 gives black.
 *
 * @param color Any colour value.
 * @param amount How much lightness to take away, from 0 to 1.
 *
 * @example darken(theme.primary, 0.1) // a pressed primary on a light theme
 *
 * @see {@link https://bottosson.github.io/posts/oklab/ | A perceptual color space for image processing}
 */
export function darken(color: ColorValue, amount: number): PackedColor {
	return getColorMath().darken(processColor(color), amount)
}

/**
 * A colour between two others, mixed in OKLab: each of L, a and b moves `amount` of the way from `from` to `to`, a
 * straight line through the colour space.
 *
 * Mixing sRGB numbers directly goes through colours that look wrong. Black and white meet at `#808080`, which looks
 * lighter than halfway (OKLab's midpoint is `#636363`), and complementary colours meet in grey or brown. A straight
 * line in OKLab keeps lightness changing evenly and colours vivid. It's what CSS `color-mix(in oklab, …)` does.
 *
 * Alpha mixes linearly, on its own. CSS premultiplies alpha before mixing, so a mix with a translucent colour can
 * differ slightly from the browser's.
 *
 * @param from The colour at 0.
 * @param to The colour at 1.
 * @param amount How far from `from` towards `to`, from 0 to 1.
 *
 * @example mix(theme.background, theme.primary, 0.15) // a background tinted with the accent
 *
 * @see {@link https://bottosson.github.io/posts/oklab/#blending-colors | Blending colors in OKLab}, with
 * gradients compared across colour spaces.
 * @see {@link https://www.w3.org/TR/css-color-5/#color-mix | CSS Color 5: color-mix()}
 * @see {@link https://www.w3.org/TR/css-color-4/#interpolation-space | CSS Color 4: choosing the interpolation space}
 */
export function mix(from: ColorValue, to: ColorValue, amount: number): PackedColor {
	return getColorMath().mix(processColor(from), processColor(to), amount)
}
