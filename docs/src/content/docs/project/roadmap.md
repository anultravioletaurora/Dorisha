---
title: Roadmap
description: How the code moves from Re-Jellify into Dorisha.
sidebar:
  order: 2
---

Dorisha is extracted from Re-Jellify rather than written from scratch.

1. **Inventory.** Tag each file in Re-Jellify's theme, fonts, icons, pressable and shared components as a *primitive* (library), a *registry component*, or *Jellify-only*.
2. **Upstream the patches** listed in [Upstream dependencies](../upstream/), as NitroUI issues and pull requests.
3. **Carve out inside Re-Jellify first.** Move the generic code into a workspace package and point Re-Jellify at it. The parity harness proves nothing changed.
4. **Config pass.** Replace the hard-coded constants with `defineDorisha` options and move the palette to shadcn's token names.
5. **Bundler plugin.** Font folders, font metrics, icon extraction and typings.
6. **Registry and CLI.** Turn the generic components (button, card, sheet, slider, switch, …) into registry items with `init`, `add` and `diff`. Re-Jellify adds them back with `dorisha add` and keeps its parity tweaks in its own copies.
7. **Uniwind flavour**, once Uniwind runs on NitroUI.
8. **Publish**, then bring it into the next app.

Re-Jellify keeps its own animation and gesture code, and its JavaScript toasts. Dorisha only takes the internal pieces its components need. Native toasts start fresh in nitro-ui-toasts.
