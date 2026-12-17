// Dorisha's colour maths. Plain C++20 with no Nitro dependency, so the tests can compile it on their own.
// Colours are NitroUI's packed 0xRRGGBBAA, carried as a double because that is how JS numbers arrive.
// src/color-math.ts mirrors this file for tests that run without the native module: change both together.
//
// Two colour models, each with the spec it follows:
//   - WCAG 2 relative luminance and contrast ratio, for accessibility checks.
//     https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
//     https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio
//   - OKLab, Björn Ottosson's perceptual colour space, for lighter, darker and mixed colours.
//     https://bottosson.github.io/posts/oklab/
//     https://www.w3.org/TR/css-color-4/#ok-lab
#pragma once

#include <algorithm>
#include <cmath>
#include <cstdint>

namespace dorisha::color {

/** sRGB channels and alpha, each from 0 to 255. Gamma-encoded, as stored. */
struct Rgba {
	double r, g, b, a;
};

/**
 * An OKLab colour. `l` is perceived lightness from 0 (black) to 1 (white). `a` runs from green (negative) to red
 * (positive) and `b` from blue (negative) to yellow (positive); together they carry hue and chroma, and both are 0
 * for greys. sRGB colours keep `a` and `b` within about ±0.4.
 */
struct Lab {
	double l, a, b;
};

/** Splits a packed 0xRRGGBBAA into its four channels. */
inline Rgba unpack(double packed) {
	const auto value = static_cast<uint32_t>(static_cast<int64_t>(packed));
	return {
		static_cast<double>((value >> 24) & 0xff),
		static_cast<double>((value >> 16) & 0xff),
		static_cast<double>((value >> 8) & 0xff),
		static_cast<double>(value & 0xff),
	};
}

/** Rounds a channel to a byte, clipping anything outside 0–255. */
inline uint32_t channel(double value) {
	return static_cast<uint32_t>(std::lround(std::clamp(value, 0.0, 255.0)));
}

/** Packs four channels back into 0xRRGGBBAA. */
inline double pack(const Rgba& c) {
	return static_cast<double>((channel(c.r) << 24) | (channel(c.g) << 16) | (channel(c.b) << 8) | channel(c.a));
}

/**
 * Decodes a gamma-encoded sRGB channel (0–255) to linear light (0–1), which is proportional to how much light the
 * screen gives off. sRGB stores channels on a curve, about a 2.2 power, so more of the 256 steps go to the dark
 * tones the eye tells apart best. A short straight segment near black avoids an infinite slope at 0.
 *
 * The threshold is the sRGB standard's 0.04045. WCAG 2's text once printed 0.03928, from an older draft; the
 * difference doesn't change any 8-bit value.
 *
 * @see https://en.wikipedia.org/wiki/SRGB#Transfer_function_(%22gamma%22)
 * @see https://www.w3.org/TR/css-color-4/#color-conversion-code
 */
inline double toLinear(double channel) {
	const double c = channel / 255;
	return c <= 0.04045 ? c / 12.92 : std::pow((c + 0.055) / 1.055, 2.4);
}

/** Encodes linear light (0–1) back to an sRGB channel (0–255). The inverse of `toLinear`. */
inline double fromLinear(double c) {
	const double s = c <= 0.0031308 ? c * 12.92 : 1.055 * std::pow(c, 1 / 2.4) - 0.055;
	return s * 255;
}

/**
 * WCAG 2 relative luminance of opaque sRGB channels: linear light weighted by how bright each primary looks. The
 * eye is most sensitive to green and least to blue; these are the Rec. 709 weights sRGB inherits.
 *
 * @see https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 * @see https://en.wikipedia.org/wiki/Relative_luminance
 */
inline double luminance(double r, double g, double b) {
	return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** WCAG 2 relative luminance of a packed colour, from 0 (black) to 1 (white). Alpha is ignored. */
inline double relativeLuminance(double packed) {
	const Rgba c = unpack(packed);
	return luminance(c.r, c.g, c.b);
}

/**
 * WCAG 2 contrast ratio, from 1 to 21: (lighter + 0.05) / (darker + 0.05). The 0.05 stands in for screen glare and
 * keeps the ratio finite for black. A translucent foreground is blended over the background first, in sRGB as the
 * screen composites it.
 *
 * @see https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio
 * @see https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html
 */
inline double contrastRatio(double foreground, double background) {
	const Rgba back = unpack(background);
	const Rgba front = unpack(foreground);
	const double alpha = front.a / 255;
	const auto blend = [alpha](double f, double b) { return f * alpha + b * (1 - alpha); };
	const double fl = luminance(blend(front.r, back.r), blend(front.g, back.g), blend(front.b, back.b));
	const double bl = luminance(back.r, back.g, back.b);
	return (std::max(fl, bl) + 0.05) / (std::min(fl, bl) + 0.05);
}

/**
 * sRGB to OKLab, in three steps:
 *
 * 1. Decode each channel to linear light.
 * 2. Mix the channels into l, m and s: roughly how strongly the eye's long, medium and short wavelength cones respond.
 *    This matrix folds sRGB → CIE XYZ → cone response into one step.
 * 3. Take each cube root, which models how perceived intensity flattens as light increases, then rotate the result
 *    into one lightness axis (L) and two opponent colour axes (a and b).
 *
 * Ottosson fitted the matrices so that equal distances in OKLab look like equal colour differences, and so that
 * changing L alone doesn't shift the hue, which is what `lighten` and `darken` rely on.
 *
 * @see https://bottosson.github.io/posts/oklab/#converting-from-linear-srgb-to-oklab
 * @see https://bottosson.github.io/posts/oklab/#how-oklab-was-derived
 * @see https://www.w3.org/TR/css-color-4/#color-conversion-code
 */
inline Lab toOklab(const Rgba& c) {
	const double r = toLinear(c.r), g = toLinear(c.g), b = toLinear(c.b);
	const double l = std::cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const double m = std::cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const double s = std::cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return {
		0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
	};
}

/**
 * OKLab back to sRGB channels: `toOklab`'s steps reversed, cubing where it took cube roots.
 *
 * Not every OKLab colour exists in sRGB: lightening a vivid blue, say, can ask for more blue than the screen has. Each
 * linear channel is clipped to 0–1, which keeps the colour displayable but can shift its hue a little at the
 * extremes. Ottosson's gamut clipping post describes mappings that keep hue at the cost of more maths.
 *
 * @see https://bottosson.github.io/posts/oklab/#converting-from-linear-srgb-to-oklab
 * @see https://bottosson.github.io/posts/gamutclipping/
 */
inline Rgba fromOklab(const Lab& lab, double alpha) {
	const double l = std::pow(lab.l + 0.3963377774 * lab.a + 0.2158037573 * lab.b, 3);
	const double m = std::pow(lab.l - 0.1055613458 * lab.a - 0.0638541728 * lab.b, 3);
	const double s = std::pow(lab.l - 0.0894841775 * lab.a - 1.2914855480 * lab.b, 3);
	return {
		fromLinear(std::clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, 0.0, 1.0)),
		fromLinear(std::clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, 0.0, 1.0)),
		fromLinear(std::clamp(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s, 0.0, 1.0)),
		alpha,
	};
}

/**
 * Interpolates in OKLab: L, a and b each move `amount` (0–1) of the way from `from` to `to`, a straight line through
 * the colour space, like CSS `color-mix(in oklab, …)`. Alpha interpolates linearly and separately; CSS premultiplies it,
 * so mixes with translucent colours can differ slightly from a browser's.
 *
 * @see https://bottosson.github.io/posts/oklab/#blending-colors
 * @see https://www.w3.org/TR/css-color-5/#color-mix
 * @see https://www.w3.org/TR/css-color-4/#interpolation-space
 */
inline double mix(double from, double to, double amount) {
	const double t = std::clamp(amount, 0.0, 1.0);
	const Rgba a = unpack(from), b = unpack(to);
	const Lab la = toOklab(a), lb = toOklab(b);
	const auto lerp = [t](double x, double y) { return x + (y - x) * t; };
	return pack(fromOklab({lerp(la.l, lb.l), lerp(la.a, lb.a), lerp(la.b, lb.b)}, lerp(a.a, b.a)));
}

/**
 * Adds `amount` to OKLab lightness, keeping a and b, so hue and chroma stay. A negative amount darkens. Past either
 * end of L's 0–1 range the result is black or white with the colour's alpha, not a clipped tint.
 *
 * @see https://bottosson.github.io/posts/oklab/
 */
inline double lighten(double packed, double amount) {
	const Rgba c = unpack(packed);
	Lab lab = toOklab(c);
	lab.l += amount;
	// Past either end there's no hue left to keep: black or white, not a clipped tint of the colour
	if (lab.l <= 0) return pack({0, 0, 0, c.a});
	if (lab.l >= 1) return pack({255, 255, 255, c.a});
	return pack(fromOklab(lab, c.a));
}

/** Subtracts `amount` from OKLab lightness. `lighten` with the amount negated. */
inline double darken(double packed, double amount) {
	return lighten(packed, -amount);
}

} // namespace dorisha::color
