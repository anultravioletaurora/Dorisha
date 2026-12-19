---
title: Upstream dependencies
description: What has to land in NitroUI or Unistyles first.
sidebar:
  order: 3
---

Dorisha can't ship patches to NitroUI or Unistyles, so these need to land upstream or be worked around inside Dorisha.

## Components

Dorisha has no components, so components Dorisha apps need are proposed to NitroUI. Apps build their own from NitroUI's views until they land:

- A slider and a switch, with native tracks and thumbs.
- A bottom sheet with snap points and scroll hand-off.
- Native pickers and date pickers.

## Renderer and gestures

- Touch location on tap and pan events.
- Cubic Bézier animation curves.
- iOS simultaneous recognition, so press feedback can combine with a pan.
- iOS press recognizers that currently block list scrolling and enclosing pans.
- Android vertical pans inside a `ScrollView`.
- Per-edge hit slop.
- Initial velocity for springs.
- A root view background.

## Accessibility

- `accessible`, `accessibilityLabel`, `accessibilityHint` and `accessibilityRole` on every view, so screen readers can name and describe controls.
- Accessibility actions and live regions.

## Text and fonts

- Unistyles `Text` forwarding `letterSpacing`, `allowFontScaling` and `fontVariant`.
- Dev font modules without the per-byte array literal.

## Materials

- A blur view for iOS < 26, unless Dorisha ships its own.
- Material 3 Expressive on Android: shape-bounded ripples, native elevation, shape morphing and Material You colors.
- Liquid Glass morphing between surfaces and the glass button styles.
- A reactive Reduce Transparency setting.
- Unistyles binding props on third-party native views such as the glass view.

## Adaptive design

- The real window size on iOS.
- Fold and posture information on both platforms.
- Hover and pointer events, cursor styles, keyboard shortcuts and a focus system.
- Adaptive tab bars in `nitro-ui-navigation`.
- Android configuration changes without losing state.
