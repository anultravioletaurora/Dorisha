---
title: Quick start
description: What a NitroUI app writes to use Dorisha.
sidebar:
  order: 2
---

## Install

```sh
bun add dorisha
```

Dorisha is a NitroUI library with a small native module, and `nitro-ui` and `unistyles` as peer dependencies. Add it to `app.json`, with its bundler plugin next to Unistyles':

```json title="app.json"
{
	"modules": ["node_modules/dorisha"],
	"bundler": { "plugins": ["unistyles/bundler", "dorisha/bundler"] }
}
```

Then run `bun run nitro-ui prepare`.

## Your config

```ts title="src/dorisha.ts"
import { defineDorisha, defineFontFamily } from 'dorisha/config'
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

Palettes use [shadcn's token names](../../guides/configuration/#colour-tokens): `background`, `foreground`, `primary`, `muted` and so on. Every palette × mode pair becomes a typed Unistyles theme.

## Wrap the app

```tsx title="src/index.tsx"
import { registerApp } from 'nitro-ui-renderer'
import { DorishaProvider } from 'dorisha/theme'
import dorisha from './dorisha'

registerApp(() => (
	<DorishaProvider config={dorisha}>
		<App />
	</DorishaProvider>
))
```

## Build a screen

The views come from NitroUI, the styles from Unistyles, and the theme from Dorisha:

```tsx title="src/screens/now-playing.tsx"
import { StyleSheet, Text } from 'unistyles'
import { lineBoxMetrics, useFont } from 'dorisha/fonts'
import { Surface } from 'dorisha/material'

export function NowPlaying() {
	return (
		<Surface material='accent' style={styles.card}>
			<Text font={useFont(700)} style={styles.title} {...lineBoxMetrics(17, 22)}>
				Now playing
			</Text>
			<Text font={useFont(400)} style={styles.artist} {...lineBoxMetrics(15, 20)}>
				Nightcall · Kavinsky
			</Text>
		</Surface>
	)
}

const styles = StyleSheet.create((theme) => ({
	card: { padding: 16, borderRadius: 16, gap: 8 },
	title: { color: theme.foreground },
	artist: { color: theme.foreground, opacity: 0.7 },
}))
```

`Text` is NitroUI's, through Unistyles, so its styles follow the theme. It uses your font and its real metrics. The card draws Liquid Glass on iOS 26 and the `accent` material's solid style elsewhere. When the user switches theme, the styles switch natively without rendering again.

Need a component NitroUI doesn't have yet? See [Components](../../guides/components/).
