import type { FontAsset } from 'nitro-ui-renderer'
import { getDorisha, type FontFamilyName, type Dorisha } from '../config'
import { useFontFamily } from '../theme'
import { getFontFace, type FontFamily } from './family'
import { DEFAULT_FONT_METRICS, type FontMetrics } from './metrics'

export * from './family'
export * from './line-box'
export { DEFAULT_FONT_METRICS, readFontMetrics, type FontMetrics } from './metrics'
export { getActiveFontMetrics } from './active'

function familyOf(config: Dorisha, name: string): FontFamily | undefined {
	return config.fonts.families[name] ?? config.fonts.families[config.fonts.default]
}

/** A face of a configured family. Without a weight, the config's `defaultWeight`. */
export function getFont(family: FontFamilyName, weight?: number, italic?: boolean): FontAsset | undefined {
	const config = getDorisha()
	const resolved = familyOf(config, family)
	return resolved && getFontFace(resolved, weight ?? config.fonts.defaultWeight, italic)
}

/** A face of the font family in use. Text using it renders again when the user picks another family. */
export function useFont(weight?: number, italic?: boolean): FontAsset | undefined {
	return getFont(useFontFamily(), weight, italic)
}

/** The metrics of the font family in use. */
export function useFontMetrics(): FontMetrics {
	const family = familyOf(getDorisha(), useFontFamily())
	return family?.metrics ?? DEFAULT_FONT_METRICS
}
