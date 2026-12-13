---
title: Accessibility
description: Following the user's accessibility settings, and checking your colours' contrast.
sidebar:
  order: 5
---

Accessibility settings belong to the user, and an app should follow them without anyone wiring each one up. Dorisha reads every setting that changes how an app should look or move, follows changes while the app runs, and applies the ones it owns on its own.

## Settings

| Setting | iOS | Android | What Dorisha does |
| --- | --- | --- | --- |
| Bold Text | Bold Text | Font weight adjustment | `useFont` picks a face 200 heavier. |
| Increase Contrast | Increase Contrast | High contrast text, or contrast level (Android 14+) | Shows your high-contrast themes. |
| Reduce Transparency | Reduce Transparency | — | `<Surface>` drops glass, as your policy says. |
| Reduce Motion | Reduce Motion | Remove animations | `useReduceMotion()` tells your animations. |
| Screen reader | VoiceOver | TalkBack | `useScreenReader()`. |
| Text size | Dynamic Type | Font size | `useFontScale()`: 1 is the default size. |

Each setting has a hook, and `useAccessibilitySettings()` returns them all. Components render again only when a setting changes.

```tsx
import { useReduceMotion, useScreenReader } from 'dorisha/accessibility'

function NowPlayingToast() {
	const reduceMotion = useReduceMotion()
	const screenReader = useScreenReader()
	// Slide in, or just appear. Stay until dismissed while VoiceOver or TalkBack reads it.
}
```

Outside React, `getAccessibilitySettings()` reads them and `onAccessibilitySettingsChange(listener)` follows them.

## Bold Text

With Bold Text on, `useFont(weight)` returns the face 200 heavier, up to 900, as system fonts do. A family without that weight uses the nearest one, as CSS does. If your design picks weights deliberately, opt out:

```ts
defineDorisha({ fonts: { families, default: 'figtree', boldText: 'ignore' } })
```

## Increase Contrast

Give `increaseContrast` the changes a theme needs: darker text, stronger borders, opaque fills. Dorisha builds a high-contrast copy of every theme from it and switches Unistyles to the copy natively while the setting is on, so `StyleSheet.create` styles follow without rendering again.

```ts
defineDorisha({
	palettes,
	increaseContrast: (theme, { mode }) => ({
		foreground: mode === 'dark' ? '#ffffff' : '#000000',
		border: theme.foreground,
	}),
})
```

`updateTheme` and `updatePalette` rebuild the copies too. `useDorishaState().contrast` says whether a copy is showing.

## Checking contrast

`checkContrast` measures the colour pairs your app draws in every theme, high-contrast copies included, using WCAG 2's formula. It returns each pair that falls short, so a test fails when a palette change makes text hard to read:

```ts
import { CONTRAST_AA_LARGE, checkContrast } from 'dorisha/accessibility'
import dorisha from '../src/dorisha'

test('every theme has readable text', () => {
	expect(
		checkContrast(dorisha, [
			{ foreground: 'foreground', background: 'background' },
			{ foreground: 'primary', background: 'background', minimum: CONTRAST_AA_LARGE },
		]),
	).toEqual([])
})
```

Pairs need 4.5:1 (`CONTRAST_AA`) unless you say otherwise. Large text and icons need 3:1 (`CONTRAST_AA_LARGE`), and `CONTRAST_AAA` is 7:1. A translucent foreground is blended over its background first, as it is on screen. `contrastRatio(a, b)` and `relativeLuminance(color)` give the numbers directly.

## Testing

`dorisha/testing` starts every test with each setting off. `setAccessibilitySettings({ boldText: true })` changes them as a user would, and `resetAccessibilitySettings()` turns them off again.

## What's still yours

Dorisha follows settings; it can't label your UI. Give every control a name a screen reader can say, keep touch targets at least 44 points (48 dp on Android), and don't carry meaning in colour alone. NitroUI's stock view props don't take accessibility labels or roles yet: see [Upstream dependencies](../../project/upstream/).
