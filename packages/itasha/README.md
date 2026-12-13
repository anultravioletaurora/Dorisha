# Itasha

Themes, colours, fonts and native materials for [NitroUI](https://github.com/margelo/nitro-ui) apps, from one config. Built on [Unistyles](https://unistyl.es/v3/other/nitro-ui).

NitroUI is the engine. Unistyles is the body. Itasha is the wrap over it: the art everyone sees. The name comes from 痛車 (itasha), a car covered in custom art.

```sh
bun add itasha
```

Itasha is a NitroUI library with a small native module. Add it to `app.json`, with its bundler plugin next to Unistyles':

```json
{
	"modules": ["node_modules/itasha"],
	"bundler": { "plugins": ["unistyles/bundler", "itasha/bundler"] }
}
```

Then run `bun run nitro-ui prepare`.

## Configure

```ts
// src/itasha.ts
import { defineFontFamily, defineItasha } from 'itasha/config'
import figtreeMetrics from '../assets/fonts/Figtree-Regular.otf?itasha-metrics'
import Regular from '../assets/fonts/Figtree-Regular.otf'
import Bold from '../assets/fonts/Figtree-Bold.otf'

const itasha = defineItasha({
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

export default itasha

declare module 'itasha/config' {
	interface Register {
		itasha: typeof itasha
	}
}

type AppThemes = typeof itasha.themes
declare module 'unistyles' {
	export interface UnistylesThemes extends AppThemes {}
}
```

- **Palettes** have whatever keys your app uses. Every palette × mode pair becomes a Unistyles theme named `${palette}_${mode}`.
- **Settings** belong to your store. Itasha reads the palette, appearance (`'system'` or a mode) and font family from it, and follows its changes. Change them there, and the whole app follows.
- **Fonts** list faces by weight. Missing weights use the nearest declared one, as CSS does. `?itasha-metrics` reads the font's ascent, descent and line gap when you build.
- **Materials** name the roles surfaces play. Each one has a `solid` style, and optionally `glass`.

## Use

```tsx
import { ItashaProvider, useTheme, themed, updatePalette } from 'itasha/theme'
import { useFont, lineBoxMetrics } from 'itasha/fonts'
import { Surface, useMaterial } from 'itasha/material'
import itasha from './itasha'

registerApp(() => (
	<ItashaProvider config={itasha}>
		<App />
	</ItashaProvider>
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
- `<Surface material>` draws Liquid Glass on iOS 26 and later, and the material's `solid` style elsewhere. `useMaterial(name)` returns the same decision for components that branch themselves.

## Tests

Preload `itasha/testing` in `bunfig.toml`. It loads `?itasha-metrics` imports and stands in for the native module, as a @3x display with Reduce Transparency off:

```toml
[test]
preload = ["itasha/testing"]
```

`setReduceTransparency(true)` from `itasha/testing` turns the simulated setting on, as a user would in Settings.

Itasha's own suite covers font parsing, the bundler and Bun plugins, theme resolution, the provider and every hook (rendered with React), materials on glass and solid devices, and the registered types (`bun run typecheck` compiles type-level tests). `bun test --coverage` enforces 95% line coverage.

For types of `?itasha-metrics` imports, add `/// <reference types="itasha/env" />` to a declaration file.

## Licence

MIT
