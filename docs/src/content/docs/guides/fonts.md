---
title: Fonts
description: Font families, build-time metrics and runtime switching.
sidebar:
  order: 2
---

## Declare a family once

```ts
import { defineFontFamily } from 'dorisha/config'

const body = defineFontFamily('figtree', {
	400: { normal: Figtree400, italic: Figtree400Italic },
	600: { normal: Figtree600, italic: Figtree600Italic },
})
```

A weight that's missing falls back to the nearest one you declared.

## Or point at a folder

The bundler plugin builds the family from file names (`Figtree-SemiBoldItalic.otf` becomes 600 italic), so you don't write dozens of imports by hand:

```ts
fonts: { body: defineFontFamily.fromFolder('assets/fonts/Figtree') }
```

## Metrics at build time

`dorisha/bundler` reads each font's `unitsPerEm`, `hhea` ascent and descent and line gap when you build. Line-box and baseline maths then works for any typeface, instead of constants hand-tuned for one. Text sits where you expect, and icons line up with it.

## Switching at runtime

Users can change the font in settings. `useFont(weight, italic)` returns the current face, and `<Text weight='600' italic>` picks it for you.

## Known gap

Dev builds currently register fonts through a large per-byte array literal. Dorisha needs this fixed in NitroUI, or ships the bundler fix itself. See [Upstream dependencies](../../project/upstream/).
