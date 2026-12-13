---
title: Quick start
description: What a NitroUI app writes to use Dorisha.
sidebar:
  order: 2
---

:::caution[Planned]
Dorisha isn't on npm yet. This page shows the intended setup.
:::

## Set up

```sh
bunx dorisha init
```

`init` installs Dorisha, adds its bundler plugin next to `unistyles/bundler` in `app.json`, writes a starter `src/dorisha.ts`, and asks which styling you want for components: Uniwind (`className`) or Unistyles (`StyleSheet`).

Dorisha is a NitroUI library with `nitro-ui` and `unistyles` as peer dependencies. The bundler plugin turns font folders into font families, reads font metrics, extracts the icon glyphs you use and generates the typings.

Icons come from [nitro-ui-vector-icons](https://anultravioletaurora.github.io/nitro-ui-vector-icons/). Add the packs you want:

```sh
bun add @nitro-ui-vector-icons/material-design-icons
```

## Your config

```ts title="src/dorisha.ts"
import { defineDorisha, defineFontFamily } from 'dorisha/config'
import MaterialDesignIcons from '@nitro-ui-vector-icons/material-design-icons'

export default defineDorisha({
	palettes: { haze: hazePalette },
	modes: ['light', 'dark'],
	radius: 10,
	fonts: { body: defineFontFamily.fromFolder('assets/fonts/Figtree') },
	icons: MaterialDesignIcons,
})
```

Palettes use [shadcn's token names](../../guides/configuration/#colour-tokens): `background`, `foreground`, `primary`, `muted` and so on. See [Icons](../../guides/icons/) for using several icon packs.

## Wrap the app

```tsx title="src/index.tsx"
import { DorishaProvider } from 'dorisha/theme'
import dorisha from './dorisha'

registerApp(() => (
	<DorishaProvider config={dorisha}>
		<App />
	</DorishaProvider>
))
```

## Add components

```sh
bunx dorisha add button card
```

The source lands in `src/components/ui/`. It's yours to edit.

## Build a screen

```tsx title="src/screens/now-playing.tsx"
import { Text } from 'dorisha'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'nitro-ui-toasts'

export function NowPlaying() {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Now playing</CardTitle>
			</CardHeader>
			<CardContent>
				<Text variant='muted'>Nightcall · Kavinsky</Text>
				<Button
					haptic='light'
					onPress={() => {
						play()
						toast.show({ preset: 'success', title: 'Playing' })
					}}
				>
					Play
				</Button>
			</CardContent>
		</Card>
	)
}
```

Text uses your font and its real metrics. The button takes its colours from the theme and presses with native feedback and haptics. The toast comes from the sibling library [nitro-ui-toasts](https://anultravioletaurora.github.io/nitro-ui-toasts/) and is drawn natively in the same font and colours.
