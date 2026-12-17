import { describe, expect, it, mock } from 'bun:test'
import type { AccessibilitySettings } from '../src/specs/AccessibilitySettings'
import { createSystem } from '../src/system'
import { DEFAULT_ACCESSIBILITY_SETTINGS } from '../src/testing'

function fakeSpec() {
	let native: ((settings: AccessibilitySettings) => void) | undefined
	let current: AccessibilitySettings = DEFAULT_ACCESSIBILITY_SETTINGS
	const spec = {
		getDisplayScale: mock(() => 3),
		getAccessibilitySettings: mock(() => current),
		setOnAccessibilitySettingsChange: mock((listener: (settings: AccessibilitySettings) => void) => {
			native = listener
		}),
	}
	const change = (changes: Partial<AccessibilitySettings>) => {
		current = { ...current, ...changes }
		native?.(current)
	}
	return { spec, change }
}

describe('createSystem', () => {
	it('reads the display scale once', () => {
		const { spec } = fakeSpec()
		const system = createSystem(spec)
		expect(system.getDisplayScale()).toBe(3)
		expect(system.getDisplayScale()).toBe(3)
		expect(spec.getDisplayScale).toHaveBeenCalledTimes(1)
	})

	it('reads accessibility settings from the platform until something listens', () => {
		const { spec, change } = fakeSpec()
		const system = createSystem(spec)
		change({ boldText: true })
		expect(system.getAccessibilitySettings().boldText).toBe(true)
		expect(system.isReduceTransparencyEnabled()).toBe(false)
	})

	it('keeps the same settings object before listening while nothing changes, as useSyncExternalStore needs', () => {
		// Like the native module: a new object on every read
		let boldText = false
		const spec = {
			getDisplayScale: () => 3,
			getAccessibilitySettings: () => ({ ...DEFAULT_ACCESSIBILITY_SETTINGS, boldText }),
			setOnAccessibilitySettingsChange: () => {},
		}
		const system = createSystem(spec)
		const first = system.getAccessibilitySettings()
		expect(system.getAccessibilitySettings()).toBe(first)
		boldText = true
		const second = system.getAccessibilitySettings()
		expect(second).not.toBe(first)
		expect(second.boldText).toBe(true)
		expect(system.getAccessibilitySettings()).toBe(second)
	})

	it('keeps one settings object while listening, and a new one after each change', () => {
		const { spec, change } = fakeSpec()
		const system = createSystem(spec)
		system.onAccessibilitySettingsChange(() => {})
		const before = system.getAccessibilitySettings()
		expect(system.getAccessibilitySettings()).toBe(before)
		const reads = spec.getAccessibilitySettings.mock.calls.length
		system.getAccessibilitySettings()
		expect(spec.getAccessibilitySettings.mock.calls.length).toBe(reads)
		change({ reduceMotion: true })
		expect(system.getAccessibilitySettings()).not.toBe(before)
		expect(system.getAccessibilitySettings().reduceMotion).toBe(true)
	})

	it('registers one native listener and fans changes out to every subscriber', () => {
		const { spec, change } = fakeSpec()
		const system = createSystem(spec)
		const a = mock(() => {})
		const b = mock(() => {})
		system.onAccessibilitySettingsChange(a)
		const stopB = system.onAccessibilitySettingsChange(b)
		expect(spec.setOnAccessibilitySettingsChange).toHaveBeenCalledTimes(1)

		change({ screenReader: true })
		expect(a).toHaveBeenCalledTimes(1)
		expect(b).toHaveBeenCalledTimes(1)

		stopB()
		change({ fontScale: 1.3 })
		expect(a).toHaveBeenCalledTimes(2)
		expect(b).toHaveBeenCalledTimes(1)
	})

	it('calls Reduce Transparency listeners only when that setting changes', () => {
		const { spec, change } = fakeSpec()
		const system = createSystem(spec)
		const listener = mock(() => {})
		const stop = system.onReduceTransparencyChange(listener)
		change({ boldText: true })
		expect(listener).not.toHaveBeenCalled()
		change({ reduceTransparency: true })
		expect(listener).toHaveBeenLastCalledWith(true)
		change({ reduceTransparency: false })
		expect(listener).toHaveBeenLastCalledWith(false)
		stop()
		change({ reduceTransparency: true })
		expect(listener).toHaveBeenCalledTimes(2)
	})
})
