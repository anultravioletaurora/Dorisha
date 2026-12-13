---
title: Coming from…
description: How the libraries you already know map onto Dorisha.
sidebar:
  order: 3
---

Dorisha borrows its model from shadcn/ui and its names from the libraries web and React Native developers already use, so most of it should be guessable. Where the names match, the behaviour matches. Where it can't, the difference is written down here.

## shadcn/ui

| shadcn/ui | Dorisha |
| --- | --- |
| `npx shadcn init`, `npx shadcn add button` | `bunx dorisha init`, `bunx dorisha add button` |
| components copied into `components/ui/` | the same |
| Radix primitives underneath | Dorisha primitives underneath: `Pressable`, `Surface`, `Text`, `Icon` |
| `cva` variants: `variant`, `size` | the same names and values (`default`, `destructive`, `outline`, `secondary`, `ghost`; `sm`, `lg`, `icon`) |
| `Card`, `CardHeader`, `CardTitle`, `CardContent` | the same composition |
| `Sheet`, `SheetTrigger`, `SheetContent` | the same, plus snap points and native scroll hand-off |
| CSS variables: `--background`, `--primary`, `--radius` | the same token names in `defineDorisha` |
| `div` | `View`, or `XStack` / `YStack` from the registry |
| web only | iOS and Android, with Liquid Glass and Material 3 Expressive variants |

## Tailwind and Uniwind

Uniwind brings Tailwind's `className` to React Native, from the author of Unistyles. Once it runs on NitroUI, Dorisha components use it, with your theme's tokens as classes (`bg-primary`, `text-muted-foreground`). Until then, components use Unistyles `variants` with the same names. See [Components](../../guides/components/).

## React Native core

| React Native | Dorisha |
| --- | --- |
| `<Pressable onPress onPressIn onLongPress>` | `<Pressable>` and `usePressable()`, with the same responder semantics: the innermost pressable with a handler wins |
| `keyboardShouldPersistTaps` | the same prop and values on Dorisha scroll views |
| `Vibration` / `expo-haptics` | `haptic='light' \| 'selection' \| …` on pressables, plus `dorisha/native` haptics |

## Tamagui

| Tamagui | Dorisha |
| --- | --- |
| `XStack`, `YStack`, `ZStack` | `XStack` and `YStack` in the registry |
| tokens (`'$4'`, `'$background'`) | theme values, or Tailwind classes with Uniwind |
| your own `Icon` wrapping react-native-vector-icons to apply theme colours | Dorisha's `Icon` takes tokens and inherits the current foreground, with packs from [nitro-ui-vector-icons](https://anultravioletaurora.github.io/nitro-ui-vector-icons/) |
| `pressStyle={{ scale: 0.95 }}` | `pressStyle` on Dorisha's `Pressable` |
| `Sheet` with `snapPoints` | `snapPoints` on `Sheet`, with shadcn's composition |
| the optimising compiler | not needed: Unistyles' bundler plugin compiles views |
| a kit you install and theme | components you own and edit |

## Sonner and Burnt

Toasts live in the sibling library [nitro-ui-toasts](https://anultravioletaurora.github.io/nitro-ui-toasts/), which borrows Sonner's API (`toast.show()`, `toast.promise()`) and Burnt's native feel, and adds theming. With Dorisha installed, it uses your theme's fonts, colours and materials.

## react-native-paper and Material 3

| Paper | Dorisha |
| --- | --- |
| M3 colour roles (`primaryContainer`, `surfaceContainerHigh`, …) | generated from your theme's source colour with Google's HCT tonal palette |
| Material everywhere | Material 3 Expressive on Android only; iOS gets Liquid Glass |

## Unistyles

Nothing to relearn. Dorisha configures Unistyles for you and builds on its `StyleSheet.create`, variants, breakpoints and runtime. Your own styles keep working as they are.

## Reanimated and Gesture Handler

Dorisha doesn't wrap these. NitroUI animates natively from a target and a curve, with no per-frame JavaScript and no worklets, so a Reanimated-shaped API would promise more than it can deliver. Dorisha's components handle their own motion internally. For your own animations and gestures, use NitroUI's `animate*` and recognizers.
