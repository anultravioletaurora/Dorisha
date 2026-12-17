import { afterEach, describe, expect, it, render, spyOn, waitFor } from 'nitro-ui-harness'
import { isLiquidGlassSupported } from 'nitro-ui-glass'
import { Surface, useMaterial } from 'dorisha/material'
import { DorishaProvider } from 'dorisha/theme'
import { processColor, View, type ViewRef } from 'nitro-ui-renderer'
import dorisha, { setAccent } from '../dorisha'
import { App } from '../App'
import { settings } from '../settings'
import { resetExample } from './reset'

afterEach(resetExample)

describe('example app', () => {
	it('renders every section and switches without errors', async () => {
		const errors = spyOn(console, 'error')
		let root: ViewRef | null = null
		await render(
			<View
				ref={(node) => {
					root = node
				}}
				layout={{ flex: 1 }}
			>
				<App />
			</View>,
		)
		await waitFor(() => expect(root!.getFrame().height).toBeGreaterThan(0))
		settings.set({ palette: 'haze', appearance: 'light' })
		setAccent('haze', '#FF6B35')
		settings.set({ palette: 'ocean', appearance: 'oled' })
		await new Promise<void>((resolve) => setTimeout(resolve, 100))
		expect(errors.mock.calls).toEqual([])
	})
})

describe('materials', () => {
	let accent: ReturnType<typeof useMaterial> | undefined
	let surface: ViewRef | null = null

	function Probe() {
		accent = useMaterial('accent')
		return (
			<Surface
				material="accent"
				ref={(node: ViewRef | null) => {
					surface = node
				}}
				layout={{ width: 40, height: 40 }}
			/>
		)
	}

	it('uses Liquid Glass where the OS has it, and the solid style elsewhere', async () => {
		settings.set({ palette: 'drift', appearance: 'dark' })
		await render(
			<DorishaProvider config={dorisha}>
				<Probe />
			</DorishaProvider>,
		)
		await waitFor(() => expect(surface).not.toBeNull())
		expect(accent!.kind).toBe(isLiquidGlassSupported ? 'glass' : 'solid')
		if (!isLiquidGlassSupported) {
			// The solid style switches natively with the theme, like any Unistyles style
			await waitFor(() =>
				expect(surface!.backgroundColor).toBe(processColor(dorisha.themes.drift_dark.primary as never)),
			)
			setAccent('drift', '#1E9BD7')
			await waitFor(() =>
				expect(surface!.backgroundColor).toBe(processColor(dorisha.themes.drift_dark.primary as never)),
			)
		}
	})
})
