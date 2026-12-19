---
title: Native utilities
description: Haptics, reduced motion, status bar and insets as Nitro modules.
sidebar:
  order: 10
---

The generic native pieces every app ends up writing, shipped as Nitro modules in `dorisha/native`:

- **Haptics** presets, used by pressables.
- **Reduced motion** and **Reduce Transparency**, both reactive. Press feedback snaps instead of animating, and materials fall back to solid.
- **Status bar** icons, following the active theme: dark on a light theme, light on a dark one. `<DorishaProvider>` sets them, with no code of your own; see [Light and dark on the platform](../configuration/#light-and-dark-on-the-platform).
- **View insets** and display scale, including bottom insets the app registers (a tab bar, a mini player) so sheets sit above them. nitro-ui-toasts reads the same insets through the Dorisha adapter.
- **Blur view**, for the iOS < 26 material tier.

These are small. The heavy native work (toasts, widgets and Live Activities) lives in sibling libraries, so the core package stays light.
