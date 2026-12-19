---
title: Components
description: Where components come from in a Dorisha app, and how they pick up your theme.
sidebar:
  order: 6
---

Dorisha doesn't ship components, and there are no plans to. No button, card, sheet or slider, installed or copied in. Components come from NitroUI, styles come from Unistyles, and Dorisha themes the result:

| Layer | Job | You write |
| --- | --- | --- |
| NitroUI | the component itself: a native view, its layout, gestures and accessibility | `<View>`, `<Text>`, `<TextInput>`, `<ScrollView>`, `<ContextMenu>`, … |
| Unistyles | how it looks | `StyleSheet.create((theme) => …)`, variants, breakpoints |
| Dorisha | what the theme is | `defineDorisha`: palettes, fonts, materials, accessibility |

Keeping components out of Dorisha means one place to fix them. A button in a theming library only helps apps that use that library; a button in NitroUI helps every NitroUI app, and Dorisha themes it the day it lands, with no release of its own.

## Theming a NitroUI view

Import NitroUI's views through Unistyles, and style them from the theme Dorisha builds:

```tsx
import { StyleSheet, Text, View } from 'unistyles'
import { useFont } from 'dorisha/fonts'

export function SectionHeader({ title }: { title: string }) {
	return (
		<View style={styles.header}>
			<Text font={useFont(700)} style={styles.title}>{title}</Text>
		</View>
	)
}

const styles = StyleSheet.create((theme) => ({
	header: { paddingVertical: 8, borderBottomWidth: 1, borderColor: theme.border },
	title: { color: theme.foreground },
}))
```

Styles from `StyleSheet.create` switch natively when the theme changes, without rendering again. `themed.*` from `dorisha/theme` covers the one-liners, such as `themed.text('foreground')`.

## What Dorisha adds to any view

Dorisha's building blocks wrap a view rather than replace it, so they work with every NitroUI component:

- **[Materials](../materials/):** `<Surface material='chrome'>` draws Liquid Glass, Material 3 Expressive or a solid fallback behind its children. `useMaterial(name)` gives the same decision to code that branches itself.
- **[Fonts](../fonts/):** `useFont(weight, italic)` and `lineBoxMetrics` for any `Text`.
- **[Icons](../icons/):** glyphs from nitro-ui-vector-icons, coloured and sized by your tokens.
- **[Pressable](../pressable/):** press styles, responder semantics and haptics on any view.
- **[Accessibility](../accessibility/):** Bold Text, Increase Contrast and Reduce Transparency applied through the theme, and hooks for the rest.

## Variants

Unistyles variants carry what a component kit's `variant` and `size` props would:

```tsx
import { StyleSheet } from 'unistyles'
import { Pressable } from 'dorisha'

export function PlayButton({ size = 'default', ...props }) {
	styles.useVariants({ size })
	return <Pressable style={styles.button} haptic='light' {...props} />
}

const styles = StyleSheet.create((theme) => ({
	button: {
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: theme.primary,
		variants: {
			size: {
				default: { height: 40, paddingHorizontal: 16 },
				sm: { height: 36, paddingHorizontal: 12 },
			},
		},
	},
}))
```

That's your code, not Dorisha's. Write the components your app needs from NitroUI's views, and keep them in your app.

## When NitroUI is missing a component

Propose it to NitroUI, as an issue or a pull request, rather than building it into Dorisha. Native components such as sliders, switches, sheets and pickers need native code on both platforms, and NitroUI is where that code is maintained. Until it lands, build it in your app from NitroUI's views and recognizers. [Upstream dependencies](../../project/upstream/#components) lists the components Dorisha apps are waiting on.
