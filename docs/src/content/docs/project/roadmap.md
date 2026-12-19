---
title: Roadmap
description: What Dorisha has shipped, and what comes next.
sidebar:
  order: 2
---

Dorisha grows in slices. Each one ships on npm before the next starts.

1. **Themes, fonts and materials.** Shipped in 0.1: `defineDorisha`, palettes and modes, font families with build-time metrics, and Liquid Glass with solid fallbacks.
2. **Accessibility.** Every system accessibility setting, live: Bold Text, Increase Contrast, Reduce Motion, Reduce Transparency, screen readers and text size. Fonts and themes follow them on their own, and `checkContrast` tests your palettes against WCAG.
3. **Upstream the patches** listed in [Upstream dependencies](../upstream/), as NitroUI issues and pull requests.
4. **Bundler plugin.** Font folders, icon extraction and typings, on top of today's font metrics.
5. **Icons and pressables.** Themed icons from nitro-ui-vector-icons, and press feedback with haptics on NitroUI's views.
6. **Adaptive design.** Window classes, fold state and input capabilities as Unistyles runtime values, and the layout building blocks.
7. **Uniwind theme**, once Uniwind runs on NitroUI.

Components, animation, gestures and toasts stay out of Dorisha. Components belong in NitroUI, Dorisha's building blocks use a small internal motion layer, and native toasts live in nitro-ui-toasts.
