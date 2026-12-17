// A JS copy of cpp/ColorMath.hpp, which `dorisha/testing` puts in place of the native module so colour maths works
// under `bun test`. Apps call the C++. __tests__/color-native.test.ts checks the two agree: change both together.
// cpp/ColorMath.hpp explains each step, and the `dorisha/color` module docs explain the colour models.

/**
 * The colour maths `dorisha/color` calls, with colours as packed 0xRRGGBBAA numbers.
 *
 * @see {@link https://www.w3.org/TR/WCAG21/#dfn-relative-luminance | WCAG 2.1: relative luminance}
 * @see {@link https://bottosson.github.io/posts/oklab/ | OKLab}
 */
export interface ColorMath {
	relativeLuminance(color: number): number
	contrastRatio(foreground: number, background: number): number
	mix(from: number, to: number, amount: number): number
	lighten(color: number, amount: number): number
	darken(color: number, amount: number): number
}

type Rgba = [r: number, g: number, b: number, a: number]
type Lab = [l: number, a: number, b: number]

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const unpack = (packed: number): Rgba => [(packed >>> 24) & 0xff, (packed >>> 16) & 0xff, (packed >>> 8) & 0xff, packed & 0xff]

// std::lround rounds halves away from zero, and every channel here is positive
const channel = (value: number) => Math.round(clamp(value, 0, 255))

const pack = ([r, g, b, a]: Rgba) => ((channel(r) << 24) | (channel(g) << 16) | (channel(b) << 8) | channel(a)) >>> 0

/** sRGB's transfer function: a stored channel (0–255) decoded to linear light (0–1). */
const toLinear = (channel: number) => {
	const c = channel / 255
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/** Linear light (0–1) encoded back to a stored sRGB channel (0–255). */
const fromLinear = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) * 255

/** WCAG 2 relative luminance: linear light weighted by the Rec. 709 coefficients. */
const luminance = (r: number, g: number, b: number) => 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)

/**
 * sRGB → linear light → cone response (l, m, s) → cube root → OKLab.
 *
 * @see {@link https://bottosson.github.io/posts/oklab/#converting-from-linear-srgb-to-oklab | Converting from linear
 * sRGB to OKLab}
 */
const toOklab = ([red, green, blue]: Rgba): Lab => {
	const r = toLinear(red)
	const g = toLinear(green)
	const b = toLinear(blue)
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
	]
}

/** OKLab back to sRGB, clipping each linear channel to 0–1 so colours outside sRGB stay displayable. */
const fromOklab = ([L, a, b]: Lab, alpha: number): Rgba => {
	const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
	const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
	const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
	return [
		fromLinear(clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, 0, 1)),
		fromLinear(clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, 0, 1)),
		fromLinear(clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s, 0, 1)),
		alpha,
	]
}

/** Adds `amount` to OKLab lightness, keeping a and b. Past 0 or 1 it's black or white. */
const lighten = (packed: number, amount: number) => {
	const c = unpack(packed)
	const [l, a, b] = toOklab(c)
	const lightness = l + amount
	if (lightness <= 0) return pack([0, 0, 0, c[3]])
	if (lightness >= 1) return pack([255, 255, 255, c[3]])
	return pack(fromOklab([lightness, a, b], c[3]))
}

export const jsColorMath: ColorMath = {
	relativeLuminance(color) {
		const [r, g, b] = unpack(color)
		return luminance(r, g, b)
	},

	contrastRatio(foreground, background) {
		const back = unpack(background)
		const front = unpack(foreground)
		const alpha = front[3] / 255
		const blend = (i: 0 | 1 | 2) => front[i] * alpha + back[i] * (1 - alpha)
		const fl = luminance(blend(0), blend(1), blend(2))
		const bl = luminance(back[0], back[1], back[2])
		return (Math.max(fl, bl) + 0.05) / (Math.min(fl, bl) + 0.05)
	},

	mix(from, to, amount) {
		const t = clamp(amount, 0, 1)
		const a = unpack(from)
		const b = unpack(to)
		const la = toOklab(a)
		const lb = toOklab(b)
		const lerp = (x: number, y: number) => x + (y - x) * t
		return pack(fromOklab([lerp(la[0], lb[0]), lerp(la[1], lb[1]), lerp(la[2], lb[2])], lerp(a[3], b[3])))
	},

	lighten,

	darken: (color, amount) => lighten(color, -amount),
}
