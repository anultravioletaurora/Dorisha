---
title: Architecture
description: Package layout, and how the pieces depend on each other.
sidebar:
  order: 1
---

Dorisha has two layers, like shadcn/ui's split between Radix and the components you copy:

```
dorisha (the library, from npm)
├─ dorisha               Text, Pressable, Surface, Icon: the primitives components build on
├─ dorisha/config        defineDorisha, definePalette, defineFontFamily
├─ dorisha/theme         DorishaProvider, useTheme, useThemeName
├─ dorisha/fonts         useFont, metrics, line-box maths
├─ dorisha/icons         Icon, for any nitro-ui-vector-icons set
├─ dorisha/material      Surface, Surface.Group, useMaterial
├─ dorisha/native        haptics, reduced motion, Reduce Transparency, status bar, insets, blur view
├─ dorisha/bundler       font folders, font metrics, icon glyph extraction, typings
└─ dorisha (CLI)         init, add, diff

registry (source you copy in)
└─ button, card, sheet, slider, switch, … in a Uniwind flavour and a Unistyles flavour
```

- The library ships as a NitroUI library, with `nitro-ui` and `unistyles` as peer dependencies, and `uniwind` as an optional one.
- Icon packs are the app's own dependencies, from [nitro-ui-vector-icons](https://anultravioletaurora.github.io/nitro-ui-vector-icons/). Dorisha doesn't depend on it: it reads any set's font, metrics and glyph map, so a pack can update without a Dorisha release.
- `dorisha/bundler` goes next to `unistyles/bundler` in `app.json`.
- The import graph is a tree: your components → Dorisha primitives → an internal motion layer → NitroUI. The motion layer isn't exported.
- The registry lives in the Dorisha repo as plain component files plus metadata (dependencies on other registry items and on primitives). `dorisha add` resolves those, and `dorisha diff` compares your copy with the registry's.

## Testing

- `bun test` covers the pure logic: spring maths, colour interpolation, theme resolution, the press state machines and the CLI.
- Every registry component is rendered in both flavours in the example app, so the Uniwind and Unistyles versions stay in step.
- `nitro-ui-harness` device tests cover sheets, font rendering, materials and theme switches on iOS and Android.
- An example app doubles as the visual regression target, with screenshots per window class.

## Open questions

- Which NitroUI and Unistyles versions to pin while both are in alpha, and how Dorisha follows `nitro-ui upgrade` migrations.
- Whether the small native modules stay in the main package or move to `dorisha-native`. With toasts and widgets moved out, one package is probably fine.

## Sibling libraries

**[nitro-ui-toasts](https://anultravioletaurora.github.io/nitro-ui-toasts/)** draws native, themable toasts in Swift and Kotlin. It used to be `dorisha/toast`, and moved out because it's most of the native code Dorisha would carry, and it's useful without Dorisha. `dorishaToasts()` from `nitro-ui-toasts/dorisha` passes it your theme, fonts and materials.

**[nitro-ui-widgets](https://anultravioletaurora.github.io/nitro-ui-widgets/)** handles home screen widgets, Lock Screen widgets and Live Activities. They need a widget extension target and system permissions that most Dorisha apps never use, they're drawn by the system rather than by your theme, and they're useful to NitroUI apps that don't use Dorisha at all. With Dorisha installed, `dorishaTheme()` passes your colours and fonts to the widgets, and a Live Activity's in-app pill uses nitro-ui-toasts' presenters.
