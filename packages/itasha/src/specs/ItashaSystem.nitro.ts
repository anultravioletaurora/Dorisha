import { Android, iOS, type HybridObject } from 'nitro-core'

export * from '#nitro/ItashaSystem'

@iOS({ language: 'swift', implementation: { className: 'HybridItashaSystem' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridItashaSystem' } })
export declare class ItashaSystem extends HybridObject {
	/** Device pixels per point. */
	static getDisplayScale(): number
	/** iOS's Reduce Transparency setting. Always `false` on Android, which has no such setting. */
	static isReduceTransparencyEnabled(): boolean
	static setOnReduceTransparencyChange(listener: (enabled: boolean) => void): void
}
