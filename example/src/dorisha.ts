import { lighten, darken } from 'dorisha/color'
import { defineDorisha } from 'dorisha/config'
import { updatePalette } from 'dorisha/theme'
import type { ColorValue } from 'nitro-ui-renderer'
import { derive, MODES, modeFrom, paletteFrom } from './palette'
import { ACCENTS, settings, type PaletteName } from './settings'

const dorisha = defineDorisha({
	palettes: {
		drift: paletteFrom(ACCENTS.drift),
		haze: paletteFrom(ACCENTS.haze),
		ocean: paletteFrom(ACCENTS.ocean),
	},
	modes: MODES,
	derive,
	materials: (theme) => ({
		accent: {
			glass: { effect: 'regular', tint: theme.primary, interactive: true },
			solid: { background: theme.primary },
		},
		card: {
			glass: { effect: 'regular' },
			solid: { background: theme.card, borderColor: theme.border, borderWidth: 1 },
		},
	}),
	// With Increase Contrast or high contrast text on, borders and secondary text take the foreground's strength
	increaseContrast: (theme) => ({ border: theme.mutedForeground, mutedForeground: theme.foreground }),
	initial: { palette: 'drift', appearance: 'system' },
	settings: {
		get: () => {
			const { palette, appearance } = settings.get()
			return { palette, appearance }
		},
		subscribe: settings.subscribe,
	},
})

export default dorisha

/**
 * Rebuilds `palette` from a new accent, in every mode. Styles from `StyleSheet.create` switch natively; components
 * that read `useTheme()` render again.
 *
 * @param palette The palette to re-tint.
 * @param accent The accent to build it from.
 */
export function setAccent(palette: PaletteName, accent: ColorValue): void {
	updatePalette(palette, (theme, mode) => {
		const colors = modeFrom(accent, mode)
		return { ...theme, ...colors, ...derive(colors) }
	})
	settings.set({ accents: { ...settings.get().accents, [palette]: accent } })
}

/** Shifts the current palette's accent a step lighter (positive) or darker (negative) in OKLab lightness. */
export function shiftAccent(amount: number): void {
	const { palette, accents } = settings.get()
	const accent = accents[palette]
	setAccent(palette, amount >= 0 ? lighten(accent, amount) : darken(accent, -amount))
}

/** Puts every palette back to its original accent. */
export function resetAccents(): void {
	for (const palette of Object.keys(ACCENTS) as PaletteName[]) setAccent(palette, ACCENTS[palette])
}

declare module 'dorisha/config' {
	interface Register {
		dorisha: typeof dorisha
	}
}

type AppThemes = typeof dorisha.themes

declare module 'unistyles' {
	export interface UnistylesThemes extends AppThemes {}
}
