// Dorisha's colour maths. Plain C++20 with no Nitro dependency, so the tests can compile it on their own.
// Colours are NitroUI's packed 0xRRGGBBAA, carried as a double because that is how JS numbers arrive.
// src/color-math.ts mirrors this file for tests that run without the native module: change both together.
#pragma once

#include <algorithm>
#include <cmath>
#include <cstdint>

namespace dorisha::color {

struct Rgba {
	double r, g, b, a; // 0 to 255
};

struct Lab {
	double l, a, b; // OKLab
};

inline Rgba unpack(double packed) {
	const auto value = static_cast<uint32_t>(static_cast<int64_t>(packed));
	return {
		static_cast<double>((value >> 24) & 0xff),
		static_cast<double>((value >> 16) & 0xff),
		static_cast<double>((value >> 8) & 0xff),
		static_cast<double>(value & 0xff),
	};
}

inline uint32_t channel(double value) {
	return static_cast<uint32_t>(std::lround(std::clamp(value, 0.0, 255.0)));
}

inline double pack(const Rgba& c) {
	return static_cast<double>((channel(c.r) << 24) | (channel(c.g) << 16) | (channel(c.b) << 8) | channel(c.a));
}

inline double toLinear(double channel) {
	const double c = channel / 255;
	return c <= 0.04045 ? c / 12.92 : std::pow((c + 0.055) / 1.055, 2.4);
}

inline double fromLinear(double c) {
	const double s = c <= 0.0031308 ? c * 12.92 : 1.055 * std::pow(c, 1 / 2.4) - 0.055;
	return s * 255;
}

/** WCAG 2 relative luminance of opaque sRGB channels. */
inline double luminance(double r, double g, double b) {
	return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

inline double relativeLuminance(double packed) {
	const Rgba c = unpack(packed);
	return luminance(c.r, c.g, c.b);
}

inline double contrastRatio(double foreground, double background) {
	const Rgba back = unpack(background);
	const Rgba front = unpack(foreground);
	const double alpha = front.a / 255;
	const auto blend = [alpha](double f, double b) { return f * alpha + b * (1 - alpha); };
	const double fl = luminance(blend(front.r, back.r), blend(front.g, back.g), blend(front.b, back.b));
	const double bl = luminance(back.r, back.g, back.b);
	return (std::max(fl, bl) + 0.05) / (std::min(fl, bl) + 0.05);
}

// OKLab, from Björn Ottosson: https://bottosson.github.io/posts/oklab/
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

/** Back to sRGB channels. Colours outside sRGB clip per channel when packed. */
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

inline double mix(double from, double to, double amount) {
	const double t = std::clamp(amount, 0.0, 1.0);
	const Rgba a = unpack(from), b = unpack(to);
	const Lab la = toOklab(a), lb = toOklab(b);
	const auto lerp = [t](double x, double y) { return x + (y - x) * t; };
	return pack(fromOklab({lerp(la.l, lb.l), lerp(la.a, lb.a), lerp(la.b, lb.b)}, lerp(a.a, b.a)));
}

inline double lighten(double packed, double amount) {
	const Rgba c = unpack(packed);
	Lab lab = toOklab(c);
	lab.l += amount;
	// Past either end there's no hue left to keep: black or white, not a clipped tint of the colour
	if (lab.l <= 0) return pack({0, 0, 0, c.a});
	if (lab.l >= 1) return pack({255, 255, 255, c.a});
	return pack(fromOklab(lab, c.a));
}

inline double darken(double packed, double amount) {
	return lighten(packed, -amount);
}

} // namespace dorisha::color
