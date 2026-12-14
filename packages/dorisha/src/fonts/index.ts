import type { FontAsset } from 'nitro-ui-renderer'
import { getDorisha, type FontFamilyName, type Dorisha, type RegisteredFontAsset } from '../config'
import { useBoldText } from '../accessibility'
import { useFontFamily } from '../theme'
import { boldTextWeight, getFontFace, type FontFamily } from './family'
import { DEFAULT_FONT_METRICS, type FontMetrics } from './metrics'

export * from './family'
export * from './line-box'
export { DEFAULT_FONT_METRICS, readFontMetrics, type FontMetrics } from './metrics'
export { getActiveFontMetrics } from './active'

function familyOf(config: Dorisha, name: string): FontFamily | undefined {
	return config.fonts.families[name] ?? config.fonts.families[config.fonts.default]
}

/**
 * A face of a configured family. Without a weight, the config's `defaultWeight`.
 *
 * @param family A family name. One the config lacks falls back to its default family.
 * @param weight Any numeric weight. Defaults to the config's `defaultWeight`.
 * @param italic Whether to use the italic face.
 * @param boldText Whether Bold Text is on. With the config's `boldText: 'system'`, picks a face 200 heavier.
 *
 * @returns `undefined` only when the config has no font families. Typed as a `FontAsset` once your registered
 * config declares families.
 */
export function getFont(
	family: FontFamilyName,
	weight?: number,
	italic?: boolean,
	boldText = false,
): RegisteredFontAsset {
	const config = getDorisha()
	const resolved = familyOf(config, family)
	const requested = weight ?? config.fonts.defaultWeight
	const bolder = boldText && config.fonts.boldText === 'system'
	const face: FontAsset | undefined =
		resolved && getFontFace(resolved, bolder ? boldTextWeight(requested) : requested, italic)
	return face as RegisteredFontAsset
}

/**
 * A face of the font family in use. Text using it renders again when the user picks another family, or turns
 * Bold Text on or off: with the config's `boldText: 'system'`, Bold Text picks a face 200 heavier.
 *
 * @param weight Any numeric weight. Defaults to the config's `defaultWeight`.
 * @param italic Whether to use the italic face.
 *
 * @example <Text font={useFont(600)}>Now playing</Text>
 */
export function useFont(weight?: number, italic?: boolean): RegisteredFontAsset {
	return getFont(useFontFamily(), weight, italic, useBoldText())
}

/** The metrics of the font family in use. */
export function useFontMetrics(): FontMetrics {
	const family = familyOf(getDorisha(), useFontFamily())
	return family?.metrics ?? DEFAULT_FONT_METRICS
}
