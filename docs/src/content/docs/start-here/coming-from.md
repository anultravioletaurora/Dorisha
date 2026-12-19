---
title: Coming from…
description: How the libraries you already know map onto NitroUI, Unistyles and Dorisha.
sidebar:
  order: 3
---

Dorisha borrows its names from the libraries web and React Native developers already use, so most of it should be guessable. Where the names match, the behaviour matches. Where it can't, the difference is written down here.

One thing is different from most of them: Dorisha has no components. Components come from NitroUI and are styled with Unistyles; Dorisha is the theme they read. See [Components](../../guides/components/).

## shadcn/ui

| shadcn/ui | In a Dorisha app |
| --- | --- |
| CSS variables: `--background`, `--primary`, `--radius` | the same token names in `defineDorisha` |
| `.dark` and theme classes | palettes × modes, switched natively |
| `npx shadcn add button` | no equivalent: build components from NitroUI's views, or propose them to NitroUI |
| `div` | NitroUI's `View` |

## Tailwind and Uniwind

Uniwind brings Tailwind's `className` to React Native, from the author of Unistyles. Once it runs on NitroUI, Dorisha generates its theme from your config, so your tokens become classes (`bg-primary`, `text-muted-foreground`). Until then, use Unistyles' `StyleSheet.create`.

## React Native core

| React Native | Dorisha |
| --- | --- |
| `<Pressable onPress onPressIn onLongPress>` | `<Pressable>` and `usePressable()`, with the same responder semantics: the innermost pressable with a handler wins |
| `keyboardShouldPersistTaps` | the same prop and values on Dorisha scroll views |
| `Vibration` / `expo-haptics` | `haptic='light' \| 'selection' \| …` on pressables, plus `dorisha/native` haptics |
| `View`, `Text`, `TextInput`, `ScrollView`, `Image` | NitroUI's, imported through Unistyles |

## Tamagui

| Tamagui | In a Dorisha app |
| --- | --- |
| `XStack`, `YStack` | NitroUI's `View` with `flexDirection` |
| tokens (`'$4'`, `'$background'`) | theme values, or Tailwind classes with Uniwind |
| your own `Icon` wrapping react-native-vector-icons to apply theme colors | Dorisha's `Icon` takes tokens and inherits the current foreground, with packs from [nitro-ui-vector-icons](https://anultravioletaurora.github.io/nitro-ui-vector-icons/) |
| `pressStyle={{ scale: 0.95 }}` | `pressStyle` on Dorisha's `Pressable` |
| the optimising compiler | not needed: Unistyles' bundler plugin compiles views |
| a component kit you install and theme | NitroUI's components, themed by Dorisha |

## Sonner and Burnt

Toasts live in the sibling library [nitro-ui-toasts](https://anultravioletaurora.github.io/nitro-ui-toasts/), which borrows Sonner's API (`toast.show()`, `toast.promise()`) and Burnt's native feel, and adds theming. With Dorisha installed, it uses your theme's fonts, colors and materials.

## react-native-paper and Material 3

| Paper | Dorisha |
| --- | --- |
| M3 colour roles (`primaryContainer`, `surfaceContainerHigh`, …) | generated from your theme's source colour with Google's HCT tonal palette |
| Material components | NitroUI's native views, with Material 3 Expressive materials on Android |
| Material everywhere | Material 3 Expressive on Android only; iOS gets Liquid Glass |

## Unistyles

Nothing to relearn. Dorisha configures Unistyles for you and builds on its `StyleSheet.create`, variants, breakpoints and runtime. Your own styles keep working as they are.

## Reanimated and Gesture Handler

Dorisha doesn't wrap these. NitroUI animates natively from a target and a curve, with no per-frame JavaScript and no worklets, so a Reanimated-shaped API would promise more than it can deliver. For your own animations and gestures, use NitroUI's `animate*` and recognizers.
