import { Android, iOS, type HybridObject } from 'nitro-core'

export * from '#nitro/DorishaSystem'

@iOS({ language: 'swift', implementation: { className: 'HybridDorishaSystem' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridDorishaSystem' } })
/** Dorisha's native module: what it reads from the platform. */
export declare class DorishaSystem extends HybridObject {
	/** Device pixels per point. */
	static getDisplayScale(): number
	/** iOS's Reduce Transparency setting. Always `false` on Android, which has no such setting. */
	static isReduceTransparencyEnabled(): boolean
	/** Sets the one listener called when Reduce Transparency is turned on or off. */
	static setOnReduceTransparencyChange(listener: (enabled: boolean) => void): void
}
