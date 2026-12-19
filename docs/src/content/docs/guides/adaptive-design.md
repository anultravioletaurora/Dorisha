---
title: Adaptive design
description: Foldables, tablets, desktop windows and smart displays.
sidebar:
  order: 11
---

Apps built with Dorisha should feel right on every screen, not just a portrait phone. The rule is **adapt to the window and the input, not to the device name**. A foldable's inner screen, an iPad in a narrow Split View and a resized desktop window get the same layout if they're the same size.

## Window classes

Dorisha uses Material's window size classes as its default Unistyles breakpoints, and maps iOS size classes onto them, so both platforms use the same words.

| Class | Width (dp/pt) | Typical device | Navigation | Panes |
| --- | --- | --- | --- | --- |
| `compact` | < 600 | phone, folded, flip cover | bottom tab bar | 1 |
| `medium` | 600–839 | foldable inner screen, small tablet | navigation rail | 1, or list + detail |
| `expanded` | 840–1199 | tablet landscape | rail or sidebar | 2 |
| `large` | 1200–1599 | large tablet, desktop window | sidebar | 2, plus a supporting pane |
| `xlarge` | ≥ 1600 | desktop, external display | sidebar | 3 |

Height classes (`compact` < 480, `medium`, `expanded` ≥ 900) catch landscape phones and tabletop half-screens. Override the thresholds in `defineDorisha({ breakpoints })`.

## Knowing where you are

```ts
const { width, height, orientation } = useWindowClass()
const { posture, hinge, separating } = useFoldState()   // 'flat' | 'tabletop' | 'book' | 'closed'
const { pointer, hover, keyboard } = useInputCapabilities()
const distance = useViewingDistance()                    // 'near' | 'far'
```

The same values are available inside `StyleSheet.create` as Unistyles runtime keys (`rt.windowClass`, `rt.posture`), so most adaptation needs no React at all.

## Layouts

- `<ListDetail>`: list and detail side by side when there's room, one stack when there isn't.
- `<SupportingPane>`: main content plus a secondary pane, such as lyrics or a queue beside a player.
- `<Feed>`: a grid whose column count follows the window class.
- `<Panes>`: draggable dividers on `expanded` and up. Content never straddles a separating hinge.
- `<Tabletop top={…} bottom={…}>`: content on the upper half and controls on the lower half when half-folded.
- Adaptive navigation: one declaration that becomes a tab bar, a rail or a sidebar.

Folding, unfolding, resizing and rotating keep scroll position, focus and playback.

## What adapts for you

Components are NitroUI's and adapt the way NitroUI builds them. Dorisha adapts what it owns, and gives your styles the values to adapt the rest:

- **Toasts** ([nitro-ui-toasts](https://anultravioletaurora.github.io/nitro-ui-toasts/)): island or cutout on phones; a corner on tablets and desktops; never across a hinge. Dorisha passes the window class and fold state through its adapter.
- **Pressables:** larger at a distance, never below 48 dp / 44 pt touch targets.
- **Your styles:** window class, posture and viewing distance as Unistyles runtime values, so a sheet, list or menu of your own can change shape with one style.

## Beyond touch

- **Hover:** `hoverStyle` on pressables and native pointer shapes.
- **Keyboard:** `useKeyboardShortcut('cmd+f', …)`, listed in each platform's shortcut overlay, plus Tab and arrow-key focus.
- **Focus:** `focusStyle` and a themed focus ring, the groundwork for TV and D-pad support.

## Devices

Phones, foldables (book and flip), tablets and desktop-class windows are in scope. Android-based smart displays get viewing-distance tokens and an ambient mode. CarPlay and Android Auto, TV, visionOS and watches wait for NitroUI to support them.
