---
title: Comparisons
description: How Dorisha relates to the rest of the NitroUI ecosystem and other frameworks.
sidebar:
  order: 4
---

The NitroUI ecosystem changes month to month, so this page gets re-checked regularly.

## The short version

Each existing project covers one piece: components, styling or animation. Dorisha covers **the theme**: one config that every component and style reads. It isn't a component library and doesn't compete with one.

## In the NitroUI ecosystem

| Project | Covers | How Dorisha relates |
| --- | --- | --- |
| NitroUI | renderer, components, navigation, layout, glass, animations, recognizers | the engine; Dorisha never duplicates it, and new components belong there |
| Unistyles for NitroUI | StyleSheet, themes, breakpoints, variants | the body; Dorisha configures it and builds its themes |
| nitro-motion | Framer Motion-style animation | complementary: use it for animation alongside Dorisha |
| nucss | real CSS on its own layout engine | an alternative to Unistyles; Dorisha bets on Unistyles |
| Uniwind | Tailwind `className` for React Native, from the author of Unistyles | complementary: Dorisha will generate its theme once it runs on NitroUI |
| NitroUI Kit | a large component set | complementary: Dorisha has no components, and a kit built on NitroUI views and Unistyles picks up a Dorisha theme |

## React Native prior art

| Project | How Dorisha relates |
| --- | --- |
| shadcn/ui | lends its token names; Dorisha doesn't follow its component model |
| Tamagui | an installed kit with a compiler. Dorisha keeps `pressStyle`, but not the kit or the compiler |
| react-native-paper | lends Material 3's colour roles, without the components |

## Other frameworks

- **SwiftUI and Jetpack Compose** are the native gold standard, each on one platform. Dorisha aims for each one's *current* look from a single React codebase.
- **Flutter** draws everything itself and lags each OS's newest design. NitroUI uses real native views, so Liquid Glass is the real thing.
- **Compose Multiplatform** shares UI, but iOS gets Material or an imitation, not Liquid Glass.

## Where Dorisha stands out

1. **The integrated theme.** One `defineDorisha` drives palettes, fonts, icons, materials and accessibility, and sibling libraries for toasts and widgets read the same theme.
2. **Native and current on each platform.** Liquid Glass on iOS and Material 3 Expressive on Android, from one material declaration.
3. **Nothing to keep in step with NitroUI.** With no components of its own, every NitroUI component is themed as soon as it ships.
4. **Small native surface.** Toasts and widgets are separate libraries, so Dorisha itself is mostly TypeScript with a few small native modules.
5. **Build-time tooling.** Font metrics, icon extraction and typings, generated for you.
6. **Proven in production first.** Extracted from a full app with a parity harness.
