---
title: Configuration and theming
description: Themes, shadcn-style tokens and the single defineDorisha config.
sidebar:
  order: 1
---

`defineDorisha` is the single source of truth for your theme. It configures [Unistyles](../../project/built-on/) for you, generates its typings, and, once Uniwind runs on NitroUI, the matching Tailwind theme too. Nothing about Unistyles is hidden: you still write `StyleSheet.create`, and you can skip `defineDorisha` and configure Unistyles yourself.

```ts title="src/dorisha.ts"
export default defineDorisha({
	palettes: { haze: hazePalette, ocean: oceanPalette },
	modes: ['light', 'dark', 'oled'],
	radius: 10,
	tokens: { space, fontSize, lineHeight },
	breakpoints: { /* optional: defaults to the window classes */ },
	settings: { source: themeSettingsFromStore },
})
```

## Colour tokens

Dorisha uses shadcn/ui's token names, so a shadcn theme feels familiar, and you can paste one in:

| Token | Used for |
| --- | --- |
| `background`, `foreground` | the page and its text |
| `card`, `card-foreground` | cards and sheets |
| `popover`, `popover-foreground` | menus and popovers |
| `primary`, `primary-foreground` | primary buttons and accents |
| `secondary`, `secondary-foreground` | secondary buttons |
| `muted`, `muted-foreground` | quiet backgrounds and secondary text |
| `accent`, `accent-foreground` | hover and pressed states |
| `destructive` | destructive actions |
| `border`, `input`, `ring` | borders, input outlines, focus rings |

With Uniwind they become classes (`bg-primary`, `text-muted-foreground`, `border-border`). With Unistyles they're `theme.colors.primary` and so on.

## Colour helpers

`dorisha/color` makes variations of a colour, in C++ shared by iOS and Android, so you don't hand-write every shade:

| Helper | Gives |
| --- | --- |
| `lighten(color, amount)` | a lighter colour: `amount` is added to OKLab lightness, which runs from 0 to 1 |
| `darken(color, amount)` | a darker colour |
| `mix(from, to, amount)` | a colour between two, `amount` of the way from `from` to `to` |
| `withAlpha(color, alpha)` | the colour with its alpha replaced |
| `relativeLuminance(color)`, `contrastRatio(a, b)` | WCAG 2's numbers: see [Accessibility](../accessibility/) |

Lightening, darkening and mixing happen in OKLab, where lightness tracks what the eye sees. A 0.1 step looks the same on yellow as on blue, and a mix of two colours doesn't go grey in the middle as an sRGB mix does. Each helper takes any colour NitroUI understands and returns its packed 0xRRGGBBAA number, which every style and theme value accepts.

Use them in `derive` to build theme values from each palette:

```ts
import { darken, mix } from 'dorisha/color'

defineDorisha({
	palettes,
	derive: (palette) => ({
		'primary-pressed': darken(palette.primary, 0.08),
		'primary-tint': mix(palette.background, palette.primary, 0.15),
	}),
})
```

In `bun test`, `dorisha/testing` runs a JS copy of the same maths.

## Palettes × modes

A palette provides the tokens for each mode:

```ts
const hazeDark = { background: '#0a0a0a', foreground: '#fafafa', primary: '#a78bfa', /* … */ }

const haze = definePalette({
	light: { background: '#ffffff', foreground: '#0a0a0a', primary: '#6d28d9', /* … */ },
	dark: hazeDark,
	oled: { ...hazeDark, background: '#000000' },
})
```

Two palettes and three modes give six typed themes (`haze_light`, `haze_dark`, …). You declare the palettes; Dorisha builds the matrix.

## Light and dark on the platform

The user's appearance choice reaches the platform too, with nothing to set up. When they pick a mode in your settings, `<DorishaProvider>` tells iOS and Android, so:

- the status bar shows dark icons on a light theme and light icons on a dark one, even when the device is set the other way;
- native sheets, menus, alerts and pickers take the same light or dark look.

`'system'` leaves it to the device, and everything follows the device as it changes.

Dorisha works out whether each mode is light or dark. `light` and `dark` are what they say. Any other mode, such as `oled` or `sepia`, is judged by its theme's `background`: a light background makes a light mode. A mode without a `background` counts as dark. Name the scheme yourself when the background doesn't tell:

```ts
defineDorisha({
	palettes,
	colorSchemes: { sepia: 'light' },
})
```

`dorisha.colorScheme(palette, mode)` returns the scheme for any theme, if you need it elsewhere.

To keep native UI on the device's setting whatever the user picks, opt out:

```ts
defineDorisha({ palettes, platformColorScheme: false })
```

### How it's applied

- **iOS**: the app's windows take the chosen interface style (`overrideUserInterfaceStyle`), and the status bar follows it.
- **Android**: the app's night mode follows the choice (`AppCompatDelegate`), and Dorisha sets the status bar icons on the activity's window. It sets them again when the activity is recreated, so this works whether or not your activity handles `uiMode` changes itself.

Both go through NitroUI's `Appearance.setColorScheme`. Don't call it yourself while this is on, or the two will fight over the scheme.

## Other tokens

`radius` sets the base corner radius, and `radius.sm`, `md`, `lg` and `xl` derive from it, as in shadcn. `space`, `fontSize` and `lineHeight` are ordinary Unistyles theme values.

## Choosing a theme

A theme comes from the system, a fixed choice, or the user's settings. The settings source plugs in, so Dorisha doesn't depend on any particular store:

```ts
settings: {
	source: {
		get: () => store.theme,           // { palette: 'haze', mode: 'system' }
		subscribe: (fn) => store.on('theme', fn),
	},
},
```

## The provider

`<DorishaProvider>` wraps `registerApp` and sets the root view's background from the theme, so a dark app doesn't flash white on a cold start.
