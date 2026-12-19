# Dorisha

Themes, colors, fonts, native materials and accessibility for [NitroUI](https://github.com/margelo/nitro-ui) apps, from one config. Built on [Unistyles](https://unistyl.es/v3/other/nitro-ui).

NitroUI is the engine. Unistyles is the body. Dorisha is the drift car you build from them. ドリ車 (dorisha) is Japanese car slang for a drift car.

The stack is NitroUI's components, styled with Unistyles, themed by Dorisha. Dorisha has no components of its own and no plans for any: components belong in NitroUI.

```sh
bun add dorisha
```

- **[Documentation](https://anultravioletaurora.github.io/Dorisha/)** — guides for configuration, fonts, colors, materials, icons, adaptive design and accessibility.
- **[dorisha on npm](https://www.npmjs.com/package/dorisha)** — the published package.
- **[Package README](packages/dorisha/README.md)** — setup, configuration and the full API tour.

## Repository

| Path | What it is |
| --- | --- |
| [`packages/dorisha`](packages/dorisha) | The library: config, themes, fonts, materials, accessibility, and a small native module. |
| [`example`](example) | A NitroUI app that shows off theme switching and colour shifting, and runs the on-device harness tests. |
| [`docs`](docs) | The documentation site, built with [Astro Starlight](https://starlight.astro.build) and served from GitHub Pages. |

## Development

```sh
bun install
bun test            # the suite, with 95% line coverage enforced in CI
bun run typecheck   # source, tests and type-level tests
bun run docs        # the documentation site, locally
```

The [example app](example) runs Dorisha on a real device, and its harness tests check the native module, theme switching and materials on an iOS simulator and an Android emulator:

```sh
cd example
bun run ios --device <simulator-UDID>
bun run test:ios --device <simulator-UDID>
bun run test:android --device <adb-serial>
```

CI runs each check as its own job: typecheck, unit tests, package contents, and the harness tests on an Android emulator and an iOS simulator.

## Licence

[MIT](LICENSE)
