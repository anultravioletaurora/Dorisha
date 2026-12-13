import { TargaSystem } from './specs/TargaSystem.nitro'
import { createSystem } from './system'

export const { getDisplayScale, isReduceTransparencyEnabled, onReduceTransparencyChange } =
	createSystem(TargaSystem)
