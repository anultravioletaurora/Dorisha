import { contrastRatio, CONTRAST_AA_LARGE, darken, lighten, mix, relativeLuminance, withAlpha } from 'dorisha/color'
import type { ColorValue } from 'nitro-ui-renderer'

/** The example's display modes. `oled` is dark on a true-black background. */
export const MODES = ['light', 'dark', 'oled'] as const
export type Mode = (typeof MODES)[number]

/**
 * The accent, lightened or darkened in small OKLab steps until it reaches `target` contrast on `background`, so the
 * same accent reads on every mode.
 */
function readable(accent: ColorValue, background: ColorValue, target: number): number {
	const lighter = relativeLuminance(background) < 0.5
	let color = withAlpha(accent, 1)
	for (let step = 0; step < 20 && contrastRatio(color, background) < target; step++) {
		color = lighter ? lighten(color, 0.03) : darken(color, 0.03)
	}
	return color
}

/** Black or white, whichever has more contrast on `background`. */
const onColor = (background: ColorValue): number =>
	contrastRatio('#ffffff', background) >= contrastRatio('#000000', background) ? 0xffffffff : 0x000000ff

/**
 * One display mode's colors, every one of them mixed from `accent` and a neutral in OKLab. Shifting the accent
 * re-tints the whole theme.
 *
 * @param accent The palette's accent colour.
 * @param mode The display mode to build.
 */
export function modeFrom(accent: ColorValue, mode: Mode) {
	const light = mode === 'light'
	const background = light ? mix('#ffffff', accent, 0.05) : mode === 'oled' ? 0x000000ff : mix('#0c0c0e', accent, 0.08)
	const primary = readable(accent, background, CONTRAST_AA_LARGE)
	return {
		background,
		foreground: light ? mix('#111114', accent, 0.15) : mix('#f6f6f8', accent, 0.06),
		card: light ? mix('#ffffff', accent, 0.02) : mix(mode === 'oled' ? '#000000' : '#151518', accent, 0.1),
		muted: light ? mix('#f1f1f3', accent, 0.12) : mix('#1d1d21', accent, 0.16),
		mutedForeground: light ? mix('#5f5f68', accent, 0.25) : mix('#a3a3ad', accent, 0.2),
		border: light ? mix('#e2e2e6', accent, 0.22) : mix('#2b2b30', accent, 0.28),
		primary,
		primaryForeground: onColor(primary),
	}
}

export type ModeColors = ReturnType<typeof modeFrom>

/** Every mode of a palette built from `accent`. */
export const paletteFrom = (accent: ColorValue): Record<Mode, ModeColors> => ({
	light: modeFrom(accent, 'light'),
	dark: modeFrom(accent, 'dark'),
	oled: modeFrom(accent, 'oled'),
})

/**
 * Values every theme adds to its palette, worked out with Dorisha's colour helpers.
 *
 * - `primaryPressed`: the accent a step towards the background's opposite, for a pressed button.
 * - `primarySoft`: the background tinted with the accent.
 * - `shadowColor`: the darker of background and foreground, at 40% alpha.
 */
export function derive(colors: ModeColors) {
	const dark = relativeLuminance(colors.background) < relativeLuminance(colors.foreground)
	return {
		primaryPressed: dark ? lighten(colors.primary, 0.08) : darken(colors.primary, 0.08),
		primarySoft: mix(colors.background, colors.primary, 0.18),
		shadowColor: withAlpha(dark ? colors.background : colors.foreground, 0.4),
	}
}
