# Dorisha example

A NitroUI app that shows Dorisha switching themes natively and shifting colors at runtime, using the system font.

- **Palette and appearance**: three palettes in light, dark and OLED modes, or following the device. Styles switch natively, without React rendering the views again.
- **Accent**: pick any accent, or nudge it lighter or darker. Each palette is built from a single accent with `mix`, `lighten`, `darken` and `contrastRatio` (see [`src/palette.ts`](src/palette.ts)), so a new accent re-tints every colour in every mode through `updatePalette`.
- **Theme values**: a swatch for every palette and derived value.
- **Materials**: Liquid Glass on iOS 26 and later, the solid style elsewhere.
- **Accessibility**: the system settings Dorisha reads.

## Run it

From the repository root, `bun install` installs and prepares the app. Then:

```sh
cd example
bun run start                               # dev server; press i or a to build and open
bun run ios --device <simulator-UDID>
bun run android --device <adb-serial>
```

If another NitroUI app's dev server already has port 8081, set `NITRO_DEV_SERVER_URL=http://localhost:8082` for both commands.

## Harness tests

`src/__tests__/*.harness.ts(x)` run inside the app on a simulator or emulator, with the real native module:

| File | Checks |
| --- | --- |
| `color.harness.ts` | The C++ colour maths against the JS copy bun's tests use |
| `system.harness.ts` | Display scale and accessibility settings from Swift and Kotlin |
| `theme.harness.tsx` | Palette and appearance switching, the platform colour scheme, accent shifting and contrast in every theme |
| `app.harness.tsx` | The whole screen renders and switches without errors, and materials pick glass or solid |

```sh
bun run test:ios --device <simulator-UDID>
bun run test:android --device <adb-serial>
```
