#pragma once

#include "ColorMath.hpp"

namespace margelo::nitro::dorisha {

/** `DorishaColor`'s static methods. Nothing makes instances: the maths lives in ColorMath.hpp. */
class HybridDorishaColor final {
public:
	static double relativeLuminance(double color) { return ::dorisha::color::relativeLuminance(color); }
	static double contrastRatio(double foreground, double background) {
		return ::dorisha::color::contrastRatio(foreground, background);
	}
	static double mix(double from, double to, double amount) { return ::dorisha::color::mix(from, to, amount); }
	static double lighten(double color, double amount) { return ::dorisha::color::lighten(color, amount); }
	static double darken(double color, double amount) { return ::dorisha::color::darken(color, amount); }
};

} // namespace margelo::nitro::dorisha
