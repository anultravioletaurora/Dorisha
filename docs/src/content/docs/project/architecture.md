---
title: Architecture
description: Package layout, and how the pieces depend on each other.
sidebar:
  order: 1
---

Dorisha is one library, and it sits on top of the stack rather than beside it:

```
your app's components
├─ NitroUI          the views: View, Text, TextInput, ScrollView, ContextMenu, navigation
├─ Unistyles        the styles: StyleSheet.create, variants, breakpoints
└─ Dorisha          the theme every style reads
```

```
dorisha (the library, from npm)
├─ dorisha               Text, Pressable, Surface, Icon: building blocks that theme NitroUI views
├─ dorisha/config        defineDorisha, definePalette, defineFontFamily
├─ dorisha/theme         DorishaProvider, useTheme, themed, updatePalette
├─ dorisha/fonts         useFont, metrics, line-box maths
├─ dorisha/color         lighten, darken, mix, withAlpha, contrast
├─ dorisha/accessibility system settings, checkContrast
├─ dorisha/icons         Icon, for any nitro-ui-vector-icons set
├─ dorisha/material      Surface, Surface.Group, useMaterial
├─ dorisha/native        haptics, reduced motion, Reduce Transparency, status bar, insets, blur view
├─ dorisha/bundler       font metrics, font folders, icon glyph extraction, typings
└─ dorisha/testing       stands in for the native module in bun test
```

- The library ships as a NitroUI library, with `nitro-ui` and `unistyles` as peer dependencies, and `uniwind` as an optional one.
- There's no component kit, registry or CLI. Components are NitroUI's, or your app's own built from NitroUI's views. See [Components](../../guides/components/).
- Icon packs are the app's own dependencies, from [nitro-ui-vector-icons](https://anultravioletaurora.github.io/nitro-ui-vector-icons/). Dorisha doesn't depend on it: it reads any set's font, metrics and glyph map, so a pack can update without a Dorisha release.
- `dorisha/bundler` goes next to `unistyles/bundler` in `app.json`.
- The import graph is a tree: your components → Dorisha's building blocks → an internal motion layer → NitroUI. The motion layer isn't exported.

## Testing

- `bun test` covers the pure logic: colour maths, theme resolution, font parsing, the press state machines and the bundler plugin.
- `nitro-ui-harness` device tests cover the native module, font rendering, materials and theme switches on iOS and Android.
- The example app doubles as the visual regression target, with screenshots per window class.

## Open questions

- Which NitroUI and Unistyles versions to pin while both are in alpha, and how Dorisha follows `nitro-ui upgrade` migrations.
- Whether the small native modules stay in the main package or move to `dorisha-native`. With toasts and widgets moved out, one package is probably fine.

## Sibling libraries

**[nitro-ui-toasts](https://anultravioletaurora.github.io/nitro-ui-toasts/)** draws native, themable toasts in Swift and Kotlin. It used to be `dorisha/toast`, and moved out because it's most of the native code Dorisha would carry, and it's useful without Dorisha. `dorishaToasts()` from `nitro-ui-toasts/dorisha` passes it your theme, fonts and materials.

**[nitro-ui-widgets](https://anultravioletaurora.github.io/nitro-ui-widgets/)** handles home screen widgets, Lock Screen widgets and Live Activities. They need a widget extension target and system permissions that most Dorisha apps never use, they're drawn by the system rather than by your theme, and they're useful to NitroUI apps that don't use Dorisha at all. With Dorisha installed, `dorishaTheme()` passes your colors and fonts to the widgets, and a Live Activity's in-app pill uses nitro-ui-toasts' presenters.
