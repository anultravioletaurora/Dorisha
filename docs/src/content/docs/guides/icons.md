---
title: Icons
description: Icon packs from nitro-ui-vector-icons, coloured and sized by your theme.
sidebar:
  order: 3
---

Dorisha doesn't ship icons of its own. The packs come from [nitro-ui-vector-icons](https://anultravioletaurora.github.io/nitro-ui-vector-icons/), the NitroUI counterpart of react-native-vector-icons, and Dorisha adds the part a theme needs: colours from your tokens, sizes from your scale, and baselines that line up with your text.

That's the gap you'd fill by hand with Tamagui and react-native-vector-icons: two libraries that don't know about each other, joined by an `Icon` wrapper in every app that reads the theme and passes plain values on. In Dorisha, the wrapper is the library's.

## Add a pack

```sh
bun add @nitro-ui-vector-icons/material-design-icons @nitro-ui-vector-icons/iconoir
```

Pass the sets to `defineDorisha`. One set:

```ts title="src/dorisha.ts"
import MaterialDesignIcons from '@nitro-ui-vector-icons/material-design-icons'

export default defineDorisha({
	// …
	icons: MaterialDesignIcons,
})
```

Several sets, by key. The first is the default:

```ts title="src/dorisha.ts"
import MaterialDesignIcons from '@nitro-ui-vector-icons/material-design-icons'
import Iconoir from '@nitro-ui-vector-icons/iconoir'
import IconoirSolid from '@nitro-ui-vector-icons/iconoir/solid'

export default defineDorisha({
	// …
	icons: { mdi: MaterialDesignIcons, iconoir: Iconoir, 'iconoir-solid': IconoirSolid },
})
```

```tsx
<Icon name='jellyfish-outline' />
<Icon set='iconoir' name='home' />
```

`name` is typed by `set`, so a misspelt icon, or a name from the wrong set, is a type error.

Any set made with `createIconSet` from `@nitro-ui-vector-icons/common` works the same way, including your own fonts. Dorisha reads the set's `font`, `metrics` and glyph map and draws the glyph with its own `Text`; it doesn't wrap the set's component.

## Colour follows the theme

`color` takes a colour token, with or without `$`, or any colour value:

```tsx
<Icon name='heart' color='destructive' />
<Icon name='heart' color='$muted-foreground' />
<Icon name='heart' color='#e11d48' />
```

It updates when the theme changes, like everything else that reads the theme.

Leave `color` out and the icon takes the **current foreground**, like `currentColor` in CSS. It's `foreground` at the root. Dorisha's `Text`, `Pressable` and `Surface` set it for their children, and so do the registry components: a default `Button` sets `primary-foreground`, an `outline` one `foreground`, a `destructive` one `destructive-foreground`. An icon inside a button matches the label without a prop:

```tsx
<Button variant='secondary'>
	<Icon name='play' />
	<Text>Play</Text>
</Button>
```

Your own components set it with `foreground`:

```tsx
<Surface material='chrome' foreground='muted-foreground'>
	<Icon name='shuffle' />
</Surface>
```

and read it with `useForeground()` from `dorisha/theme`.

## Size follows the text

`size` takes a `fontSize` token or a number. Leave it out and the icon takes the size of the text around it, like `1em` in CSS, so an icon in a `Button size='sm'` is the small size. Outside any text the default is the `md` token.

## Baselines that line up

Each platform places icon-font glyphs a little differently, and next to a label they tend to sit high or low. Dorisha places the glyph's em box from the set's `metrics` (units per em, ascent and descent), so an icon centred next to text sits on the same line on iOS and Android. nitro-ui-vector-icons exports the metrics with each set; for other fonts the bundler plugin reads them at build time.

## Only the icons you use

A pack's glyph map lists every icon (7,447 for MDI). The bundler plugin finds the names your app passes as string literals and replaces the map with just those. When a name is only known at runtime (`name={item.icon}`), the plugin keeps that set's whole map and says so in the build log. Typing the value as a union of literal names (an `as const` array, say) brings it back down.

The font file itself is shipped whole.

## Tab bars and images

NitroUI's `tabBarIcon` and `Image` take an image, not a component. Import the icon's SVG from the pack instead:

```tsx
import home from '@nitro-ui-vector-icons/iconoir/svg/regular/home.svg'

<Tab.Screen name='Home' component={Home} options={{ tabBarIcon: home }} />
```

The SVGs are single-colour, and the tab bar tints them. `DorishaProvider` sets the tab bar's active and inactive tints from `primary` and `muted-foreground`, so they follow the theme too.

## Props

- `name`, and `set` when you configured more than one.
- `color`: a theme token, `'$token'` or a colour. Defaults to the current foreground.
- `size`: a `fontSize` token or a number. Defaults to the surrounding text size.
- `onPress`, with hit slop. For a full button with feedback, add the registry's `Button` and use `size='icon'`.
- Everything else `Text` takes, such as `layout` and `style`.

SVG paths are supported too, through a vector graphics view, for icons that aren't in any font.
