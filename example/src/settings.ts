import type { ColorValue } from 'nitro-ui-renderer'

/** The example's palettes, each built from one accent colour. */
export const ACCENTS = {
	drift: '#E0157A',
	haze: '#887BFF',
	ocean: '#1E9BD7',
} as const satisfies Record<string, ColorValue>

export type PaletteName = keyof typeof ACCENTS
export type AppearanceSetting = 'system' | 'light' | 'dark' | 'oled'

export interface ExampleSettings {
	palette: PaletteName
	appearance: AppearanceSetting
	/** The accent each palette is built from now. Starts as `ACCENTS`, and the accent controls shift it. */
	accents: Record<PaletteName, ColorValue>
}

const INITIAL: ExampleSettings = { palette: 'drift', appearance: 'system', accents: { ...ACCENTS } }

let state: ExampleSettings = INITIAL
const listeners = new Set<() => void>()

/**
 * The user's choices, as an app's settings store would hold them. Dorisha reads `palette` and `appearance` from here
 * through `defineDorisha`'s `settings` source; a real app would persist them.
 */
export const settings = {
	get: (): ExampleSettings => state,
	set(changes: Partial<ExampleSettings>): void {
		state = { ...state, ...changes }
		for (const listener of listeners) listener()
	},
	subscribe(listener: () => void): () => void {
		listeners.add(listener)
		return () => {
			listeners.delete(listener)
		}
	},
	/** Back to the first launch's settings. Tests call this between cases. */
	reset(): void {
		settings.set({ ...INITIAL, accents: { ...ACCENTS } })
	},
}
