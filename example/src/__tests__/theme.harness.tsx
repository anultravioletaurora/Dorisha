import { memo } from 'react'
import { afterEach, describe, expect, it, render, waitFor } from 'nitro-ui-harness'
import { checkContrast, CONTRAST_AA_LARGE } from 'dorisha/accessibility'
import { lighten, mix } from 'dorisha/color'
import { DorishaProvider, themed, useTheme, useThemeName } from 'dorisha/theme'
import { Appearance, processColor, type ViewRef } from 'nitro-ui-renderer'
import { View } from 'unistyles'
import dorisha, { setAccent, shiftAccent } from '../dorisha'
import { ACCENTS, settings } from '../settings'
import { resetExample } from './reset'

afterEach(resetExample)

let seen: { name?: string; primary?: unknown; renders: number } = { renders: 0 }
let primarySwatch: ViewRef | null = null
let backgroundSwatch: ViewRef | null = null
let staticRenders = 0

/** Reads the theme through hooks, so it renders again on every switch. */
function Reader() {
	const name = useThemeName()
	const { primary } = useTheme()
	seen = { name, primary, renders: seen.renders + 1 }
	return (
		<View
			ref={(node) => {
				primarySwatch = node
			}}
			style={themed.background('primary')}
			layout={{ width: 1, height: 1 }}
		/>
	)
}

/** Reads no hooks: its style switches natively, and React never renders it again. */
const Static = memo(function Static() {
	staticRenders++
	return (
		<View
			ref={(node) => {
				backgroundSwatch = node
			}}
			style={themed.background('background')}
			layout={{ width: 1, height: 1 }}
		/>
	)
})

async function renderApp() {
	seen = { renders: 0 }
	staticRenders = 0
	await render(
		<DorishaProvider config={dorisha}>
			<Reader />
			<Static />
		</DorishaProvider>,
	)
}

const nativeColor = (value: unknown) => processColor(value as never)

describe('theme switching', () => {
	it('resolves the palette and appearance from the settings source', async () => {
		settings.set({ palette: 'ocean', appearance: 'oled' })
		await renderApp()
		await waitFor(() => expect(seen.name).toBe('ocean_oled'))
		expect(seen.primary).toBe(dorisha.themes.ocean_oled.primary)
		await waitFor(() => expect(primarySwatch!.backgroundColor).toBe(nativeColor(dorisha.themes.ocean_oled.primary)))
		expect(backgroundSwatch!.backgroundColor).toBe(nativeColor(0x000000ff))
	})

	it('switches every palette and mode natively, without rendering styled views again', async () => {
		settings.set({ palette: 'drift', appearance: 'light' })
		await renderApp()
		await waitFor(() => expect(seen.name).toBe('drift_light'))
		const before = staticRenders
		for (const palette of ['haze', 'ocean', 'drift'] as const) {
			for (const appearance of ['dark', 'oled', 'light'] as const) {
				settings.set({ palette, appearance })
				const name = `${palette}_${appearance}` as const
				await waitFor(() => expect(seen.name).toBe(name))
				await waitFor(() =>
					expect(backgroundSwatch!.backgroundColor).toBe(nativeColor(dorisha.themes[name].background)),
				)
				expect(primarySwatch!.backgroundColor).toBe(nativeColor(dorisha.themes[name].primary))
			}
		}
		expect(staticRenders).toBe(before)
	})

	it('tells the platform which scheme the user chose, and follows the device for system', async () => {
		settings.set({ appearance: 'light' })
		await renderApp()
		await waitFor(() => expect(Appearance.getColorScheme()).toBe('light'))
		settings.set({ appearance: 'oled' })
		await waitFor(() => expect(Appearance.getColorScheme()).toBe('dark'))
		settings.set({ appearance: 'system' })
		await waitFor(() => expect(seen.name).toBe(`drift_${Appearance.getColorScheme()}`))
	})
})

describe('colour shifting', () => {
	it('re-tints every mode of a palette from a new accent', async () => {
		settings.set({ palette: 'drift', appearance: 'dark' })
		await renderApp()
		await waitFor(() => expect(seen.name).toBe('drift_dark'))
		const oldPrimary = dorisha.themes.drift_dark.primary
		const before = staticRenders

		setAccent('drift', '#2BB673')
		await waitFor(() => expect(seen.primary).not.toBe(oldPrimary))
		const theme = dorisha.themes.drift_dark
		await waitFor(() => expect(primarySwatch!.backgroundColor).toBe(nativeColor(theme.primary)))
		expect(backgroundSwatch!.backgroundColor).toBe(nativeColor(theme.background))
		// Derived values are rebuilt from the new accent too
		expect(theme.primarySoft).toBe(mix(theme.background, theme.primary, 0.18))
		expect(dorisha.themes.drift_light.primary).not.toBe(oldPrimary)
		// Other palettes keep theirs
		expect(settings.get().accents.haze).toBe(ACCENTS.haze)
		expect(staticRenders).toBe(before)
	})

	it('shifts the accent lighter and back', async () => {
		settings.set({ palette: 'haze', appearance: 'light' })
		await renderApp()
		shiftAccent(0.06)
		expect(settings.get().accents.haze).toBe(lighten(ACCENTS.haze, 0.06))
		await waitFor(() => expect(primarySwatch!.backgroundColor).toBe(nativeColor(dorisha.themes.haze_light.primary)))
		resetExample()
		expect(settings.get().accents.haze).toBe(ACCENTS.haze)
	})

	it('keeps text readable in every theme, before and after shifting', () => {
		const pairs = [
			{ foreground: 'foreground', background: 'background' },
			{ foreground: 'foreground', background: 'card' },
			{ foreground: 'primaryForeground', background: 'primary', minimum: CONTRAST_AA_LARGE },
			{ foreground: 'primary', background: 'background', minimum: CONTRAST_AA_LARGE },
			{ foreground: 'mutedForeground', background: 'background', minimum: CONTRAST_AA_LARGE },
		] as const
		expect(checkContrast(dorisha, pairs)).toEqual([])
		for (const accent of ['#F2B705', '#2BB673', '#1E9BD7', '#111111', '#FFFFFF']) {
			setAccent('drift', accent)
			expect(checkContrast(dorisha, pairs)).toEqual([])
		}
	})
})
