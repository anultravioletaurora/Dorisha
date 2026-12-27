import { Android, iOS } from 'nitro-core'
import type { View } from 'nitro-ui-renderer/hybrids'

export * from '#nitro/DorishaRipple'

@iOS({ language: 'swift', implementation: { className: 'HybridDorishaRipple' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridDorishaRipple' } })
/**
 * A view that draws Material's touch ripple over its content on Android, clipped to its own corner radius. The touches
 * that start the ripple still reach the gestures inside it. iOS has no ripple, so there it's a plain view.
 */
export declare class DorishaRipple extends View {
	public constructor()
	/** The ripple's colour as `0xRRGGBBAA`, or `undefined` for the platform's. */
	rippleColor: number | undefined
}
