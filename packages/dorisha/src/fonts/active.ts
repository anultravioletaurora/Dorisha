import { DEFAULT_FONT_METRICS, type FontMetrics } from './metrics'

let active: FontMetrics = DEFAULT_FONT_METRICS

/** The metrics of the font family in use. `DorishaProvider` keeps this current. */
export const getActiveFontMetrics = (): FontMetrics => active

/**
 * Sets the metrics `getActiveFontMetrics` returns. `DorishaProvider` calls this; apps rarely need to.
 *
 * @param metrics The metrics of the font family now in use.
 */
export function setActiveFontMetrics(metrics: FontMetrics): void {
	active = metrics
}
