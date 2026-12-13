import { describe, expect, it, mock } from 'bun:test'
import { createSystem } from '../src/system'

function fakeSpec() {
	let native: ((enabled: boolean) => void) | undefined
	const spec = {
		getDisplayScale: mock(() => 3),
		isReduceTransparencyEnabled: mock(() => false),
		setOnReduceTransparencyChange: mock((listener: (enabled: boolean) => void) => {
			native = listener
		}),
	}
	return { spec, change: (enabled: boolean) => native?.(enabled) }
}

describe('createSystem', () => {
	it('reads the display scale once', () => {
		const { spec } = fakeSpec()
		const system = createSystem(spec)
		expect(system.getDisplayScale()).toBe(3)
		expect(system.getDisplayScale()).toBe(3)
		expect(spec.getDisplayScale).toHaveBeenCalledTimes(1)
	})

	it('asks the platform for Reduce Transparency each time', () => {
		const { spec } = fakeSpec()
		const system = createSystem(spec)
		spec.isReduceTransparencyEnabled.mockReturnValue(true)
		expect(system.isReduceTransparencyEnabled()).toBe(true)
	})

	it('registers one native listener and fans changes out to every subscriber', () => {
		const { spec, change } = fakeSpec()
		const system = createSystem(spec)
		const a = mock(() => {})
		const b = mock(() => {})
		system.onReduceTransparencyChange(a)
		const stopB = system.onReduceTransparencyChange(b)
		expect(spec.setOnReduceTransparencyChange).toHaveBeenCalledTimes(1)

		change(true)
		expect(a).toHaveBeenCalledWith(true)
		expect(b).toHaveBeenCalledWith(true)

		stopB()
		change(false)
		expect(a).toHaveBeenLastCalledWith(false)
		expect(b).toHaveBeenCalledTimes(1)
	})
})
