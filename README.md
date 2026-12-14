# Dorisha

Themes, colours, fonts, native materials and accessibility for [NitroUI](https://github.com/margelo/nitro-ui) apps, from one config. Built on [Unistyles](https://unistyl.es/v3/other/nitro-ui).

NitroUI is the engine. Unistyles is the body. Dorisha is the drift car you build from them. ドリ車 (dorisha) is Japanese car slang for a drift car.

```sh
bun add dorisha
```

- **[Documentation](https://anultravioletaurora.github.io/Dorisha/)** — guides for configuration, fonts, materials, components, adaptive design and accessibility.
- **[dorisha on npm](https://www.npmjs.com/package/dorisha)** — the published package.
- **[Package README](packages/dorisha/README.md)** — setup, configuration and the full API tour.

## Repository

| Path | What it is |
| --- | --- |
| [`packages/dorisha`](packages/dorisha) | The library: config, themes, fonts, materials, accessibility, and a small native module. |
| [`docs`](docs) | The documentation site, built with [Astro Starlight](https://starlight.astro.build) and served from GitHub Pages. |

## Development

```sh
bun install
bun test            # the suite, with 95% line coverage enforced in CI
bun run typecheck   # source, tests and type-level tests
bun run docs        # the documentation site, locally
```

## Licence

[MIT](LICENSE)
