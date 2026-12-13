---
title: Introduction
description: What Dorisha is, why it exists, and what it deliberately leaves out.
sidebar:
  order: 1
---

NitroUI is the engine. Unistyles is the body. Dorisha is the drift car you build from them: ドリ車 (dorisha) is Japanese car slang for a drift car. It's the tooling that ties the two together, shaped like the tools web and cross-platform developers already know, starting with shadcn/ui.

Dorisha doesn't replace NitroUI, Unistyles or Uniwind. When one of them can do something, Dorisha calls it. See [Built on](../../project/built-on/). Dorisha exists for the code every NitroUI app ends up writing for itself: theme plumbing, fonts, icons, native materials, pressables and the basic components.

## Why

NitroUI was in need of a design system, so I built one. Every NitroUI app ends up writing the same pieces before it can build a single screen of its own, and copying them from app to app means fixing every bug twice:

- **Theme plumbing:** palettes, light and dark modes, switching themes natively, and the user's choice of each.
- **Fonts:** every weight's face, and line-box maths so text sits where the font's metrics say.
- **Materials:** Liquid Glass where the OS has it, and a solid fallback everywhere else.
- **Accessibility:** following the user's Bold Text, Increase Contrast, Reduce Motion, Reduce Transparency and text size settings, and checking colour contrast.
- **Icons**, themed. [nitro-ui-vector-icons](https://anultravioletaurora.github.io/nitro-ui-vector-icons/) draws the glyphs.
- **Pressables:** responder semantics, press feedback and keyboard dismissal.
- **Components:** sheet, slider, button, text, checkbox, radio, input and spinner.

## Goals

- **You own your components.** Like shadcn/ui, `dorisha add button` copies the source into your app. Restyle anything by editing it; nothing needs forking.
- **Hooks for anything reactive, declarations for anything configured.** The current theme, the current font and press state are hooks. Themes, tokens, font families and icon packs are declared once, in config.
- **Much less boilerplate.** A new app goes from `create-nitro-ui` to themed text, icons, a pressable button and a sheet with one config file and one provider.
- **Familiar to web developers.** Someone who knows shadcn/ui and Tailwind should recognise the components, variants and tokens. React Native's `Pressable` and Material 3's colour roles carry over too. Where NitroUI can't match something, the docs say so.
- **Built on Unistyles and Uniwind.** Styling goes through Unistyles' `StyleSheet.create`, or Uniwind's `className` once it runs on NitroUI. Dorisha adds no styling engine of its own.
- **The newest design system on each platform.** Liquid Glass on iOS 26+, Material 3 Expressive on Android. Older OS versions fall back to a lower tier; they never hold the API back. Props describe *roles* (`material='chrome'`, `variant='tonal'`), not a design system's version.
- **Right on every screen.** Layouts adapt to window size, posture and input rather than device names. See [Adaptive design](../../guides/adaptive-design/).
- **Pay for what you use.** Only the components you add are in your app. Icon maps include only the glyphs you use.

## Non-goals

- **A public animation or gesture API.** NitroUI animates natively from a target and a curve, and its gesture recognizers still have platform gaps. Dorisha's components use a small internal motion layer for things like sheets, sliders and press feedback, but Dorisha doesn't offer Reanimated- or Gesture Handler-style APIs of its own. Use NitroUI's `animate*` and recognizers directly, or a dedicated library.
- **A React Native compatibility layer.** Unistyles `compat` mode already covers style names, and NitroUI's migration guide covers the rest.
- **An optimising compiler.** The Unistyles bundler plugin already compiles views.
- **Toasts, widgets and Live Activities.** These are their own libraries, [nitro-ui-toasts](https://anultravioletaurora.github.io/nitro-ui-toasts/) and [nitro-ui-widgets](https://anultravioletaurora.github.io/nitro-ui-widgets/), so apps that don't need them don't link their native code. Each takes your Dorisha theme in one line.
- **A component kit you can't change.** Components are source you own, not a dependency you configure.
- **App-specific quirks.** Matching an older design pixel for pixel lives in that app's own copies of the components.

## Status

Dorisha is on npm (`bun add dorisha`) with the first slice: themes, colour palettes, fonts with build-time metrics, Liquid Glass materials with solid fallbacks, and the system accessibility settings. Its [README](https://github.com/anultravioletaurora/Dorisha/tree/main/packages/dorisha) has the API as shipped. Icons, pressables, components, the registry and the CLI are still in design: those pages describe the planned API, and the [roadmap](../../project/roadmap/) covers what comes next.
