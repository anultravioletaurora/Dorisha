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
5. **Registry and CLI.** The generic components (button, card, sheet, slider, …) as registry items with `init`, `add` and `diff`. Apps that need to match an older design keep their tweaks in their own copies.
6. **Uniwind flavour**, once Uniwind runs on NitroUI.

Animation, gestures and toasts stay out of Dorisha. Its components use a small internal motion layer, and native toasts live in nitro-ui-toasts.
