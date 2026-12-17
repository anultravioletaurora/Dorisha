import { describe, expect, it } from 'nitro-ui-harness'
import { getAccessibilitySettings, getDisplayScale, isReduceTransparencyEnabled, onAccessibilitySettingsChange } from 'dorisha'
import { Platform } from 'nitro-ui-core'

describe('DorishaSystem', () => {
	it('reads the display scale', () => {
		const scale = getDisplayScale()
		expect(scale).toBeGreaterThanOrEqual(1)
		expect(scale).toBeLessThanOrEqual(4)
		expect(getDisplayScale()).toBe(scale)
	})

	it('reads every accessibility setting', () => {
		const settings = getAccessibilitySettings()
		for (const key of ['reduceTransparency', 'reduceMotion', 'boldText', 'increaseContrast', 'screenReader'] as const) {
			expect(typeof settings[key]).toBe('boolean')
		}
		expect(settings.fontScale).toBeGreaterThan(0)
		expect(isReduceTransparencyEnabled()).toBe(settings.reduceTransparency)
		// Android has no Reduce Transparency setting
		if (Platform.OS === 'android') expect(settings.reduceTransparency).toBe(false)
	})

	it('observes changes, and keeps the same object until one happens', () => {
		const stop = onAccessibilitySettingsChange(() => {})
		const first = getAccessibilitySettings()
		expect(getAccessibilitySettings()).toBe(first)
		expect(typeof stop).toBe('function')
		stop()
	})
})
