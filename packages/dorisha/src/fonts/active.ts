import { DEFAULT_FONT_METRICS, type FontMetrics } from './metrics'

let active: FontMetrics = DEFAULT_FONT_METRICS

/** The metrics of the font family in use. `DorishaProvider` keeps this current. */
export const getActiveFontMetrics = (): FontMetrics => active

export function setActiveFontMetrics(metrics: FontMetrics): void {
	active = metrics
}
