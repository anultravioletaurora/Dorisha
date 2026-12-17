// Runs cpp/ColorMath.hpp for color-native.test.ts: one operation per stdin line, one result per stdout line.
#include "../../cpp/ColorMath.hpp"
#include <cstdio>
#include <iostream>
#include <string>

int main() {
	std::string op;
	double a, b, c;
	while (std::cin >> op >> a >> b >> c) {
		using namespace dorisha::color;
		double result = 0;
		if (op == "relativeLuminance") result = relativeLuminance(a);
		else if (op == "contrastRatio") result = contrastRatio(a, b);
		else if (op == "mix") result = mix(a, b, c);
		else if (op == "lighten") result = lighten(a, b);
		else if (op == "darken") result = darken(a, b);
		else return 1;
		std::printf("%.17g\n", result);
	}
	return 0;
}
