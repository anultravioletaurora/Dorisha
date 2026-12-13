---
title: Comparisons
description: How Dorisha relates to the rest of the NitroUI ecosystem and other frameworks.
sidebar:
  order: 4
---

The NitroUI ecosystem changes month to month, so this page gets re-checked regularly.

## The short version

Each existing project covers one piece: animation, styling or components. Dorisha's pitch is **the integrated layer**: one config, one theme, and everything else reads from it.

## In the NitroUI ecosystem

| Project | Covers | How Dorisha relates |
| --- | --- | --- |
| NitroUI | renderer, navigation, layout, glass, animations, recognizers | the engine; Dorisha never duplicates it |
| Unistyles for NitroUI | StyleSheet, themes, breakpoints, variants | the body; Dorisha configures it and wraps over it |
| nitro-motion | Framer Motion-style animation | complementary: use it for animation alongside Dorisha |
| nucss | real CSS on its own layout engine | an alternative to Unistyles; Dorisha bets on Unistyles |
| Uniwind | Tailwind `className` for React Native, from the author of Unistyles | complementary: the intended styling for Dorisha's copied components, once it runs on NitroUI |
| NitroUI Kit | a large component set | overlaps with Dorisha's registry; Dorisha's edge is theming, native materials and owning the code, not component count |

## React Native prior art

| Project | How Dorisha relates |
| --- | --- |
| shadcn/ui | the model: primitives in a library, components copied into your app |
| react-native-reusables, gluestack-ui v2 | the same copy-in model on React Native, with NativeWind. Proof the model works off the web |
| Tamagui | an installed kit with a compiler. Dorisha keeps a few names (`XStack`, `pressStyle`) but not the model |

## Other frameworks

- **SwiftUI and Jetpack Compose** are the native gold standard, each on one platform. Dorisha aims for each one's *current* look from a single React codebase.
- **Flutter** draws everything itself and lags each OS's newest design. NitroUI uses real native views, so Liquid Glass is the real thing.
- **Compose Multiplatform** shares UI, but iOS gets Material or an imitation, not Liquid Glass.

## Where Dorisha stands out

1. **The integrated layer.** One `defineDorisha` drives themes, fonts, icons, materials and component variants, and sibling libraries for toasts and widgets read the same theme.
2. **Native and current on each platform.** Liquid Glass on iOS and Material 3 Expressive on Android, from one material declaration.
3. **Small native surface.** Toasts and widgets are separate libraries, so Dorisha itself is mostly TypeScript with a few small native modules.
4. **shadcn's model, on native.** `dorisha add`, components you own, shadcn's variants and tokens, with Liquid Glass and Material 3 Expressive underneath.
5. **Build-time tooling.** Font metrics, icon extraction and typings, generated for you.
6. **Proven in production first.** Extracted from a full app with a parity harness.
