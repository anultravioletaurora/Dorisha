import { ItashaSystem } from './specs/ItashaSystem.nitro'
import { createSystem } from './system'

export const { getDisplayScale, isReduceTransparencyEnabled, onReduceTransparencyChange } =
	createSystem(ItashaSystem)
