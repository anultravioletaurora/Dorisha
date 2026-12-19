---
title: Pressable
description: Pressables with React Native responder semantics, press styles and haptics.
sidebar:
  order: 7
---

## usePressable

```tsx
const press = usePressable({
	onPress,
	onPressIn,
	onLongPress,
	scale: 0.96,
	opacity: 0.8,
})
```

It follows React Native's responder semantics: when pressables are nested, the innermost one with a handler wins.

## Pressable and pressStyle

`<Pressable>` is the component form: a NitroUI `View` with press handling, for building your own buttons, rows and cards. It also takes Tamagui's `pressStyle`:

```tsx
<Pressable style={styles.card} pressStyle={{ scale: 0.95 }} onPress={open} />
```

On a surface with a native material, the press is native too: a bounded ripple on Android and interactive glass on iOS. See [Materials](../materials/).

## Keyboard taps

Dorisha scroll views take `keyboardShouldPersistTaps` with React Native's values, so a tap outside an input dismisses the keyboard the way you expect.

## Haptics

```tsx
<Pressable haptic='light' onPress={save} style={styles.save} />
```

`haptic` accepts `'light'`, `'medium'`, `'heavy'`, `'selection'`, `'success'`, `'warning'` and `'error'`, backed by the [native haptics module](../native-utilities/).
