---
title: Built on
description: The projects Dorisha stands on, and how it tries to be a good neighbour to them.
sidebar:
  order: 0
---

Dorisha is glue. Almost everything it does sits on someone else's work, and it only exists because these projects do.

## The engine and the body

- **NitroUI** renders real native views, handles layout and navigation, and runs native animations and gesture recognizers. Dorisha never duplicates what NitroUI ships.
- **nitro-ui-glass** provides Liquid Glass on iOS 26. Dorisha's `Surface` uses it for the glass tier.
- **Unistyles** is the styling engine: `StyleSheet.create`, themes, breakpoints, variants and native theme switching without re-renders. Dorisha configures it and builds on it; it doesn't wrap or replace it.
- **Uniwind**, from the author of Unistyles, brings Tailwind's `className` to React Native. Once it runs on NitroUI, it's the intended way to style Dorisha's components.

## Where the ideas come from

- **shadcn/ui** gave Dorisha its model: primitives in a library, components copied into your app, and its variant and token names.
- **Radix UI** shaped the composition (`Card` with `CardHeader`, `Sheet` with `SheetTrigger`), via shadcn.
- **class-variance-authority** (`cva`) is what the Uniwind flavour of each component uses for variants.
- **react-native-reusables** and **gluestack-ui** showed that the copy-in model works on React Native.
- **Tamagui** set the bar for theming and tokens in React Native, and lends Dorisha a few names (`XStack`, `YStack`, `pressStyle`).
- **Material Color Utilities** generates Material 3 colour roles from your theme for Android.
- **nitro-ui-vector-icons** provides the icon packs, Material Design Icons by Pictogrammers and Iconoir by Luca Burgio among them. Dorisha colours and sizes them from your theme.
- **react-native-vector-icons** is the model nitro-ui-vector-icons follows.

## Being a good neighbour

Dorisha tries to make these projects stronger, not route around them:

- **No styling engine of our own.** If Unistyles or Uniwind can do it, Dorisha calls them.
- **Fixes go upstream.** When Dorisha needs a change in NitroUI, Unistyles or Uniwind, it's proposed there as an issue or pull request. Dorisha doesn't ship patched copies of anyone's code.
- **We defer when they grow.** If one of these projects adds something Dorisha does, such as theme generation, breakpoints or a component, Dorisha adopts theirs and removes its own.
- **Extensions through supported APIs.** New runtime values, such as window classes and fold posture, are proposed upstream or added through extension points the projects support.
- **No free copies of paid features.** If any of these projects offers paid features, Dorisha won't rebuild them for free.
- **Credit in the open.** This page, the README and the package description name what Dorisha is built on.

If you maintain one of these projects and something here doesn't sit right, please open an issue. We'd rather hear it early.
