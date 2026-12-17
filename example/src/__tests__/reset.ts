import { Appearance } from 'nitro-ui-renderer'
import { resetAccents } from '../dorisha'
import { settings } from '../settings'

/** Puts the settings, every palette's accent and the platform colour scheme back, so tests don't leak into each other. */
export function resetExample(): void {
	resetAccents()
	settings.reset()
	Appearance.setColorScheme('auto')
}
