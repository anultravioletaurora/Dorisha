# Dorisha

Themes, colors, fonts, native materials and accessibility for [NitroUI](https://github.com/margelo/nitro-ui) apps, from one config. Built on [Unistyles](https://unistyl.es/v3/other/nitro-ui).

NitroUI is the engine. Unistyles is the body. Dorisha is the drift car you build from them. ドリ車 (dorisha) is Japanese car slang for a drift car.

The stack is NitroUI's components, styled with Unistyles, themed by Dorisha. Dorisha has no components of its own and no plans for any: components belong in NitroUI, and Dorisha themes whatever NitroUI ships.

```sh
bun add dorisha
```

Dorisha is a NitroUI library with a small native module. Add it to `app.json`, with its bundler plugin next to Unistyles':

```json
{
	"modules": ["node_modules/dorisha"],
	"bundler": { "plugins": ["unistyles/bundler", "dorisha/bundler"] }
}
```

Then run `bun run nitro-ui prepare`.

## Configure

```ts
// src/dorisha.ts
import { defineFontFamily, defineDorisha } from 'dorisha/config'
import figtreeMetrics from '../assets/fonts/Figtree-Regular.otf?dorisha-metrics'
import Regular from '../assets/fonts/Figtree-Regular.otf'
import Bold from '../assets/fonts/Figtree-Bold.otf'

const dorisha = defineDorisha({
	palettes: {
		haze: {
			light: { background: '#ffffff', foreground: '#0c0622', primary: '#4b0fd6' },
			dark: { background: '#19181c', foreground: '#ffffff', primary: '#887bff' },
		},
	},
	fonts: {
		families: { figtree: defineFontFamily({ 400: { normal: Regular }, 700: { normal: Bold } }, figtreeMetrics) },
		default: 'figtree',
	},
	materials: (theme) => ({
		accent: { glass: { effect: 'regular', tint: theme.primary }, solid: { background: theme.primary } },
	}),
	settings: {
		get: () => ({ palette: store.palette, appearance: store.appearance, font: store.font }),
		subscribe: (listener) => store.subscribe(listener),
	},
})

export default dorisha

declare module 'dorisha/config' {
	interface Register {
		dorisha: typeof dorisha
	}
}

type AppThemes = typeof dorisha.themes
declare module 'unistyles' {
	export interface UnistylesThemes extends AppThemes {}
}
```

- **Palettes** have whatever keys your app uses. Every palette × mode pair becomes a Unistyles theme named `${palette}_${mode}`.
- **Settings** belong to your store. Dorisha reads the palette, appearance (`'system'` or a mode) and font family from it, and follows its changes. Change them there, and the whole app follows.
- **The platform** follows the appearance too: the status bar shows dark icons on a light theme and light icons on a dark one, and native sheets, menus and alerts match, even when the device is set the other way. `light` and `dark` modes are what they say, and other modes are judged by their `background`. Name one with `colorSchemes: { sepia: 'light' }`, or opt out with `platformColorScheme: false`.
- **Fonts** list faces by weight. Missing weights use the nearest declared one, as CSS does. `?dorisha-metrics` reads the font's ascent, descent and line gap when you build.
- **Materials** name the roles surfaces play. Each one has a `solid` style, and optionally `glass` and a Material 3 `material` tier, such as `material: { ripple: true }`.

## Use

```tsx
import { DorishaProvider, useTheme, themed, updatePalette } from 'dorisha/theme'
import { useFont, lineBoxMetrics } from 'dorisha/fonts'
import { Surface, useMaterial } from 'dorisha/material'
import dorisha from './dorisha'

registerApp(() => (
	<DorishaProvider config={dorisha}>
		<App />
	</DorishaProvider>
))

function Toolbar() {
	return (
		<Surface material='accent' layout={{ padding: 12 }}>
			<Text font={useFont(700)} style={themed.text('foreground')} {...lineBoxMetrics(16, 22)}>
				Now playing
			</Text>
		</Surface>
	)
}

// A colour picked at runtime, for every mode of a palette
updatePalette('haze', (theme) => ({ ...theme, primary: '#ff066f' }))
```

- Styles from `StyleSheet.create((theme) => …)` and `themed.*` switch natively when the theme changes, without rendering again. `useTheme()` readers render again.
- `useFont(weight, italic)` returns a face of the family in use.
- `lineBoxMetrics(fontSize, lineBox)` centres glyphs in a line box from the font's own metrics, as React Native and the web do. NitroUI's iOS labels otherwise put all the leading above the glyphs.
- `<Surface material>` draws Liquid Glass on iOS 26 and later, and the material's `solid` style elsewhere. On Android, an interactive material shows presses with Material's native touch ripple. `useMaterial(name)` returns the same decision for components that branch themselves, and `isRippleSupported` says whether this build has the ripple.

## Accessibility

Dorisha follows every system accessibility setting while the app runs, and applies the ones it owns:

| Setting | iOS | Android | What Dorisha does |
| --- | --- | --- | --- |
| Bold Text | Bold Text | Font weight adjustment | `useFont` picks a face 200 heavier. Set `fonts.boldText: 'ignore'` to opt out. |
| Increase Contrast | Increase Contrast | High contrast text, or contrast level (Android 14+) | Shows your `increaseContrast` themes, switched natively. |
| Reduce Transparency | Reduce Transparency | — | `<Surface>` follows `reduceTransparency: 'system' \| 'solid'`. |
| Reduce Motion | Reduce Motion | Remove animations | `useReduceMotion()`, for your animations. |
| Screen reader | VoiceOver | TalkBack | `useScreenReader()`. |
| Text size | Dynamic Type | Font size | `useFontScale()`: 1 is the default size. |

```ts
defineDorisha({
	// …
	increaseContrast: (theme, { mode }) => ({
		foreground: mode === 'dark' ? '#ffffff' : '#000000',
		border: theme.foreground,
	}),
})
```

```tsx
import { useAccessibilitySettings, useReduceMotion } from 'dorisha/accessibility'

const reduceMotion = useReduceMotion()
animate(view, { opacity: 1 }, { duration: reduceMotion ? 0 : 250 })
```

`checkContrast(config, pairs)` measures colour pairs with WCAG 2's formula in every theme, high-contrast copies included, and returns each that falls short. Run it in a test so a palette change can't quietly make text hard to read:

```ts
import { CONTRAST_AA_LARGE, checkContrast } from 'dorisha/accessibility'

expect(
	checkContrast(dorisha, [
		{ foreground: 'foreground', background: 'background' },
		{ foreground: 'primary', background: 'background', minimum: CONTRAST_AA_LARGE },
	]),
).toEqual([])
```

`contrastRatio(a, b)` and `relativeLuminance(color)` from `dorisha/color` give the numbers directly.

## Colour helpers

`dorisha/color` makes variations of a colour, in C++ shared by iOS and Android:

```ts
import { darken, lighten, mix, withAlpha } from 'dorisha/color'

lighten(theme.primary, 0.1) // a step lighter
darken(theme.primary, 0.1) // a step darker
mix(theme.background, theme.primary, 0.15) // the background, tinted with the accent
withAlpha(theme.foreground, 0.5)
```

`lighten`, `darken` and `mix` work in OKLab, where lightness tracks what the eye sees: a 0.1 step looks the same on yellow as on blue, and mixes don't go grey in the middle. They take any colour NitroUI understands and return its packed 0xRRGGBBAA number, which every style and theme value accepts. The [Colors guide](https://anultravioletaurora.github.io/Dorisha/guides/colors/) explains the maths. Use them in `derive` to build theme values from a palette:

```ts
defineDorisha({
	palettes,
	derive: (palette) => ({ 'primary-pressed': darken(palette.primary, 0.08) }),
})
```

## Tests

Preload `dorisha/testing` in `bunfig.toml`. It loads `?dorisha-metrics` imports and stands in for the native module, as a @3x display with every accessibility setting off:

```toml
[test]
preload = ["dorisha/testing"]
```

`setAccessibilitySettings({ boldText: true })` from `dorisha/testing` changes simulated settings, as a user would in Settings, and `resetAccessibilitySettings()` turns them all off again. `setReduceTransparency(true)` still works.

`getPlatformColorScheme()` returns what `DorishaProvider` last told the platform, such as `{ chosen: 'system', inUse: 'dark' }`, and `resetPlatformColorScheme()` forgets it.

Dorisha's own suite covers font parsing, the bundler and Bun plugins, theme resolution, the provider and every hook (rendered with React), materials on glass, solid and ripple devices, every accessibility setting and contrast check, and the registered types (`bun run typecheck` compiles type-level tests). `bun test --coverage` enforces 95% line coverage.

For types of `?dorisha-metrics` imports, add `/// <reference types="dorisha/env" />` to a declaration file.

## Licence

MIT
