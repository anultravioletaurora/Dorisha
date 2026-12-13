---
title: Materials
description: Liquid Glass on iOS, Material 3 Expressive on Android, and the fallbacks.
sidebar:
  order: 4
---

Glass is part of the theme, not a branch in every component. A theme declares named **materials** (`chrome`, `card`, `overlay`, `accent`, …), each describing what it looks like on each design system. `<Surface material='chrome'>` draws the best version the device can show.

Each platform gets its own native design system, and the **newest** one: Liquid Glass on iOS, Material 3 Expressive on Android. A material names its role once, and each platform renders that role its own way.

## Declaring materials

```ts title="src/dorisha.ts"
defineDorisha({
	materials: (theme) => ({
		chrome: {
			glass: { effect: 'regular', tint: theme.primary, tintAlpha: 0.8 },
			material: { container: 'surfaceContainer', elevation: 2, shape: 'extraLarge' },
			blur: { style: 'systemMaterial', tint: theme.background, tintAlpha: 0.6 },
			solid: { background: theme.background, shadow: '$2' },
		},
		accent: {
			glass: { effect: 'regular', tint: theme.primary, interactive: true },
			material: { container: 'primaryContainer', elevation: 1, ripple: true },
			solid: { background: theme.primary, shadow: '$1' },
		},
		overlay: {
			glass: { effect: 'clear' },
			material: { container: 'scrim', opacity: 0.32 },
			solid: { background: theme.translucent },
		},
	}),
	tonal: { source: (theme) => theme.primary, dynamicColor: false },
	materialPolicy: 'auto', // 'auto' | 'solid'
})
```

## Which tier each device gets

| | iOS 26+ | iOS < 26 | Android | Reduce Transparency or `materialPolicy: 'solid'` |
| --- | --- | --- | --- | --- |
| First choice | `glass` | `blur` | `material` | `solid` |
| Fallback | `blur` → `solid` | `solid` | `solid` | — |

A missing tier falls through to the next one, and every material must define `solid`. Android never shows glass or blur unless a material asks for it (`android: 'blur'`), because a blurred surface on Android tends to look like a broken copy of iOS. Apps never check OS versions themselves.

## Using surfaces

```tsx
<Surface material='chrome' style={styles.toolbar}>
	<Button size='icon' variant='ghost'><Icon name='play' /></Button>
</Surface>

<Surface.Group spacing={24}>
	<Surface material='accent' interactive>…</Surface>
	<Surface material='accent' interactive>…</Surface>
</Surface.Group>
```

`<Surface>` is a drop-in `View`. `<Surface.Group>` merges nearby glass on iOS and becomes a *connected group* on Android (shared outer corners, squared inner corners, a 2 dp gap). For components that need to branch themselves, `useMaterial('chrome')` returns `{ kind, props, onColor }`.

## Glass, translated to Material 3

If a material defines `glass` but not `material`, Dorisha derives the Material 3 tier from it, so the two stay in step:

| Glass | Material 3 |
| --- | --- |
| `effect: 'regular'` with a `tint` | the container role for that tint (`primary` → `primaryContainer`, none → `surfaceContainer`) |
| `effect: 'clear'` | `surfaceContainerLow` at reduced opacity, or `scrim` for full-screen overlays |
| `tintAlpha` | how far up the container scale it sits (`Low` → `Highest`) |
| `interactive: true` | a ripple, an M3 state layer and a press scale |
| the depth glass draws itself | `elevation` 0–5 |
| `cornerRadius` | an M3 Expressive shape token |
| glass adapting text colour | the matching `on*` colour for text and icons |

## Theme-aware on every tier

- Material 3 colour roles are generated from your theme's source colour with Google's HCT tonal-palette algorithm. Apps that already define the roles can supply them instead.
- `tonal.dynamicColor: true` uses the wallpaper-based Material You palette on Android 12+.
- Glass tint, M3 roles and solid colours all follow the active Unistyles theme. A theme switch updates them natively, without a re-render.
- Glass follows the *app's* light or dark mode, not the system's.
- Text and icons on a surface default to its `on*` colour, with a dev-mode contrast check.

## Components with a material prop

The registry's `Card`, `SheetContent` and toolbar components take `material`, and `Button variant='glass'` draws Liquid Glass on iOS and a filled tonal button on Android. Because the components are yours, adding a material to one of your own is a one-line change: wrap it in `<Surface>`. Toasts from [nitro-ui-toasts](https://anultravioletaurora.github.io/nitro-ui-toasts/) take the same material names through the Dorisha adapter. Native tab bars and headers from `nitro-ui-navigation` keep each platform's own look; Dorisha only passes them colours.
