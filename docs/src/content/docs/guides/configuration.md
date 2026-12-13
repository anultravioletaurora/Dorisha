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

## Palettes × modes

A palette provides the tokens for each mode:

```ts
const haze = definePalette({
	light: { background: '#ffffff', foreground: '#0a0a0a', primary: '#6d28d9', /* … */ },
	dark: { background: '#0a0a0a', foreground: '#fafafa', primary: '#a78bfa', /* … */ },
	oled: { extends: 'dark', background: '#000000' },
})
```

Two palettes and three modes give six typed themes (`haze_light`, `haze_dark`, …). You declare the palettes; Dorisha builds the matrix.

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
