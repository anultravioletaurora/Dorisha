---
title: Colours
description: Lighter, darker and mixed colours from your palette, contrast checks, and the colour maths behind them.
sidebar:
  order: 2
---

`dorisha/color` makes variations of your palette's colours, so you don't hand-write every shade, and measures contrast the way accessibility guidelines do.

```ts
import { contrastRatio, darken, lighten, mix, withAlpha } from 'dorisha/color'

lighten(theme.primary, 0.1) // a step lighter
darken(theme.primary, 0.1) // a step darker
mix(theme.background, theme.primary, 0.15) // the background, tinted with the accent
withAlpha(theme.foreground, 0.5) // half transparent
contrastRatio(theme.foreground, theme.background) // at least 4.5 for body text
```

| Helper | Gives |
| --- | --- |
| `lighten(color, amount)` | a lighter colour: `amount` is added to OKLab lightness, which runs from 0 to 1 |
| `darken(color, amount)` | a darker colour: `amount` is taken away |
| `mix(from, to, amount)` | a colour `amount` of the way from `from` to `to` |
| `withAlpha(color, alpha)` | the colour with its alpha replaced |
| `relativeLuminance(color)` | how much light a colour gives off, from 0 (black) to 1 (white) |
| `contrastRatio(foreground, background)` | WCAG 2's contrast ratio, from 1 to 21 |

Each takes any colour NitroUI understands, such as `'#887bff'`, `'rgba(25, 24, 28, 0.75)'` or a packed number, and the colour helpers return NitroUI's packed 0xRRGGBBAA number, which every style and theme value accepts.

## In your theme

Use the helpers in `derive` to add values to every theme from its palette. They're worked out once per theme when the config loads:

```ts title="src/dorisha.ts"
import { darken, mix, relativeLuminance, withAlpha } from 'dorisha/color'

defineDorisha({
	palettes,
	derive: (palette) => {
		// Whichever is darker: the background on a dark theme, the text on a light one
		const shade =
			relativeLuminance(palette.background) <= relativeLuminance(palette.foreground)
				? palette.background
				: palette.foreground
		return {
			primaryPressed: darken(palette.primary, 0.08),
			primaryTint: mix(palette.background, palette.primary, 0.15),
			shadowColor: withAlpha(shade, 0.75),
		}
	},
})
```

Name derived values in camelCase, like your palette's, so `useTheme()` destructures: `const { shadowColor } = useTheme()`.

## How much to change

`amount` is a step in OKLab lightness, where 0 is black and 1 is white, so it means the same on every colour:

| `amount` | Looks like |
| --- | --- |
| 0.03–0.05 | a subtle hover or focus state |
| 0.08–0.1 | a clear pressed state |
| 0.2 | a different shade of the same colour |

Lightening past white gives white, and darkening past black gives black. Alpha always stays.

## The colour maths

Dorisha uses two colour models: one for measuring contrast and one for making variations.

### From stored colour to light

Screens store sRGB channels gamma-encoded: on a curve close to a 2.2 power, so more of the 256 steps go to the dark tones the eye tells apart best. Both models first decode each channel back to linear light, which is proportional to how much light the screen gives off:

```
c = channel / 255
linear = c ≤ 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ^ 2.4
```

The short straight segment near black avoids an infinite slope at 0. Encoding runs the same curve backwards.

### Contrast: WCAG 2 relative luminance

Relative luminance weights each linear channel by how bright that primary looks. The eye is most sensitive to green and least to blue:

```
L = 0.2126 R + 0.7152 G + 0.0722 B
```

The contrast ratio compares the lighter colour's luminance with the darker's:

```
ratio = (L_lighter + 0.05) / (L_darker + 0.05)
```

The 0.05 stands in for glare reflected off a real screen, so even black gives off a little light, and it keeps the ratio finite. A translucent foreground is blended over its background first, as the screen draws it. WCAG asks for 4.5:1 for body text and 3:1 for large text and icons: see [Accessibility](../accessibility/#checking-contrast) to check every theme in a test.

Luminance measures light, not how light a colour looks: mid-grey `#777777` has a luminance of only about 0.18. That's right for contrast, which is about light reaching the eye, but wrong for making a step lighter, so variations use OKLab instead.

### Variations: OKLab

sRGB numbers don't track what we see. Adding the same amount to every channel looks like a big step on blue and a small one on yellow. Halfway between black and white is `#808080`, which looks lighter than halfway, and halfway between red and green is a muddy olive.

[OKLab](https://bottosson.github.io/posts/oklab/) is a colour space Björn Ottosson designed so that equal distances look like equal differences. It has three axes:

- **L**: perceived lightness, from 0 (black) to 1 (white).
- **a**: green (negative) to red (positive).
- **b**: blue (negative) to yellow (positive).

Together, a and b carry hue and chroma (colourfulness), and both are 0 for greys. Getting there from sRGB takes three steps:

1. Decode each channel to linear light, as above.
2. Mix the channels into l, m and s: roughly how strongly the eye's long, medium and short wavelength cones respond.
3. Take each one's cube root, which models how perceived intensity flattens as light increases, and rotate the result into L, a and b.

Both steps use matrices Ottosson fitted to colour-appearance data. Coming back reverses each step. The web adopted the same space: CSS has `oklab()`, `oklch()` and `color-mix(in oklab, …)`.

With that:

- **`lighten` and `darken`** change L alone. Because OKLab keeps hue steady as lightness changes, the colour stays the same hue and colourfulness, just lighter or darker.
- **`mix`** moves each of L, a and b the same fraction of the way, a straight line through the space. Lightness changes evenly, so black and white meet at `#636363`, and colours stay vivid instead of turning grey. It's what CSS `color-mix(in oklab, …)` does. Alpha mixes linearly on its own; CSS premultiplies alpha, so mixes with translucent colours can differ slightly from a browser's.

### Colours sRGB can't show

Some OKLab colours have no sRGB equivalent: lightening a vivid blue can ask for more blue than the screen has. Dorisha clips each linear channel to the displayable range, which keeps the result on screen but can shift its hue a little at the extremes. Ottosson's [gamut clipping post](https://bottosson.github.io/posts/gamutclipping/) covers mappings that keep the hue at the cost of more maths.

## Where it runs

The maths runs in C++ shared by iOS and Android (`cpp/ColorMath.hpp`), so it isn't repeated per platform. Parsing a colour and replacing its alpha are a few bit operations, so `withAlpha` and colour parsing stay in JS.

In `bun test`, `dorisha/testing` puts a JS copy of the same maths in place of the native module, so your tests need no mocks. Dorisha's own tests compile the C++ and check that it agrees with the JS copy.

## Further reading

- [A perceptual color space for image processing](https://bottosson.github.io/posts/oklab/), Björn Ottosson's introduction to OKLab: [the conversion code](https://bottosson.github.io/posts/oklab/#converting-from-linear-srgb-to-oklab), [how it was derived](https://bottosson.github.io/posts/oklab/#how-oklab-was-derived) and [how it blends](https://bottosson.github.io/posts/oklab/#blending-colors).
- [sRGB gamut clipping](https://bottosson.github.io/posts/gamutclipping/), on colours sRGB can't show.
- [CSS Color 4: OKLab and OKLCh](https://www.w3.org/TR/css-color-4/#ok-lab), [sample conversion code](https://www.w3.org/TR/css-color-4/#color-conversion-code) and [choosing an interpolation space](https://www.w3.org/TR/css-color-4/#interpolation-space).
- [CSS Color 5: `color-mix()`](https://www.w3.org/TR/css-color-5/#color-mix).
- WCAG 2.1's definitions of [relative luminance](https://www.w3.org/TR/WCAG21/#dfn-relative-luminance) and [contrast ratio](https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio), and [Understanding 1.4.3](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html), on why 4.5:1.
- [sRGB's transfer function](https://en.wikipedia.org/wiki/SRGB#Transfer_function_(%22gamma%22)) and [relative luminance](https://en.wikipedia.org/wiki/Relative_luminance) on Wikipedia.
