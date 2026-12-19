import { afterAll, describe, expect, it, waitFor } from 'nitro-ui-harness'
import { getAccessibilitySettings, onAccessibilitySettingsChange } from 'dorisha'
import { Platform } from 'nitro-ui-core'

// Asks the host to change the device's text size; see test-server/system.ts.
async function setTextSize(size: 'larger' | 'default') {
	const response = await fetch(`http://127.0.0.1:9877/font-scale?platform=${Platform.OS}&size=${size}`, { method: 'POST' })
	if (!response.ok) throw new Error(`Could not change the text size: ${await response.text()}`)
}

afterAll(() => setTextSize('default'))

describe('accessibility settings', () => {
	it('reports a text size change to listeners and to the next read', async () => {
		await setTextSize('default')
		await waitFor(() => expect(getAccessibilitySettings().fontScale).toBeCloseTo(1, 1), { timeout: 10_000 })
		const before = getAccessibilitySettings()
		const seen: number[] = []
		const stop = onAccessibilitySettingsChange((settings) => seen.push(settings.fontScale))

		await setTextSize('larger')
		await waitFor(() => expect(seen.at(-1)).toBeGreaterThan(before.fontScale), { timeout: 10_000 })
		const after = getAccessibilitySettings()
		expect(after).not.toBe(before)
		expect(after.fontScale).toBe(seen.at(-1)!)

		await setTextSize('default')
		await waitFor(() => expect(seen.at(-1)).toBeCloseTo(before.fontScale, 2), { timeout: 10_000 })
		stop()
	}, 40_000)

	it('stops calling a listener once it unsubscribes', async () => {
		const seen: number[] = []
		const stop = onAccessibilitySettingsChange((settings) => seen.push(settings.fontScale))
		stop()
		const kept: number[] = []
		const keep = onAccessibilitySettingsChange((settings) => kept.push(settings.fontScale))

		await setTextSize('larger')
		await waitFor(() => expect(kept.length).toBeGreaterThan(0), { timeout: 10_000 })
		expect(seen).toEqual([])
		keep()
	}, 30_000)
})
