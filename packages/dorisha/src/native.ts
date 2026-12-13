import { DorishaSystem } from './specs/DorishaSystem.nitro'
import { createSystem } from './system'

export const { getDisplayScale, isReduceTransparencyEnabled, onReduceTransparencyChange } =
	createSystem(DorishaSystem)
